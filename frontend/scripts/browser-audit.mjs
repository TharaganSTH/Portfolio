/**
 * Optional browser smoke/a11y/performance check against dist, with no production
 * dependency on Playwright or axe. See docs/pre-three-release.md.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const root = resolve("dist");
const types = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".webp":"image/webp", ".ico":"image/x-icon", ".png":"image/png", ".pdf":"application/pdf" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const path = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!path.startsWith(root + sep)) throw Error("Invalid path");
    if (!(await stat(path)).isFile()) throw Error("Not a file");
    res.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream" });
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader"],
});
const sizes = [{width:320,height:640},{width:375,height:812},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}];
const results = [];
const errors = [];
const metrics = [];
async function modeReady(page, mode) {
  await page.waitForFunction(m => document.documentElement.dataset.mode === m &&
    !document.querySelector(".mode-veil, #opening-loader"), mode);
}
async function open(page, search = "") {
  // Deterministic local baseline: external fonts/network are not part of this
  // test. The browser uses the CSS font fallbacks.
  await page.route("**/*", route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(origin + search, { waitUntil: "load" });
  await modeReady(page, "professional");
  assert.equal(await threeLoaded(page), false, "No Three.js in professional mode");
}
async function threeLoaded(page) {
  return page.evaluate(() => performance.getEntriesByType("resource").some(r => /carbonRenderer-.*\.js/.test(r.name)));
}
async function activatePortrait(page, mode) {
  await page.locator(".portrait-trigger").focus();
  await page.keyboard.press("Enter");
  await modeReady(page, mode);
  assert.equal(await page.evaluate(() => document.activeElement?.classList.contains("portrait-trigger")), true, "restore portrait focus");
}
async function audit(page, mode, width) {
  const layout = await page.evaluate(() => {
    const nav = document.getElementById("navbar").getBoundingClientRect();
    const gauge = document.querySelector(".floating-scroll").getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const navLinks = [...document.querySelectorAll("#navbar a")].map(a => a.getBoundingClientRect());
    return {
      viewport, documentWidth: document.documentElement.scrollWidth,
      navFits: navLinks.every(b => b.left >= -1 && b.right <= viewport + 1 && b.top >= nav.top - 1 && b.bottom <= nav.bottom + 1),
      gaugeWidth: Math.round(gauge.width),
      gaugeFits: gauge.left >= 0 && gauge.right <= viewport + 1,
      brokenPortraits: [...document.querySelectorAll(".portrait-layers img")].some(i => i.complete && i.naturalWidth === 0),
    };
  });
  assert.equal(layout.documentWidth, layout.viewport, `${mode}: horizontal overflow on ${width}px`);
  assert.ok(layout.navFits && layout.gaugeFits && !layout.brokenPortraits, JSON.stringify(layout));
  assert.equal(layout.gaugeWidth, width <= 720 ? (mode === "developer" ? 78 : 54) : (mode === "developer" ? 114 : 62));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const output = await window.axe.run(document, {runOnly: {type:"tag", values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return output.violations.map(v => ({id:v.id, count:v.nodes.length, targets:v.nodes.map(n=>n.target).slice(0,5)}));
  });
  results.push({width, mode, ...layout, violations});
  if(violations.length) console.log("AXE", width, mode, JSON.stringify(violations));
}
async function sampleFrames(page, mobile) {
  return page.evaluate(async mobile => {
    const intervals = [], longTasks = [];
    const observer = PerformanceObserver.supportedEntryTypes.includes("longtask")
      ? new PerformanceObserver(list => longTasks.push(...list.getEntries().map(e=>e.duration))) : null;
    observer?.observe({entryTypes:["longtask"]});
    const start = performance.now();
    let last, frames = 0;
    await new Promise(resolve => {
      function frame(now) {
        if (last != null) intervals.push(now-last);
        last=now;
        if (now-start>=1800) { resolve(); return; }
        const x = innerWidth*(.5 + .32*Math.sin(frames*.29)), y = innerHeight*(.5 + .25*Math.cos(frames*.24));
        if (!mobile) window.dispatchEvent(new PointerEvent("pointermove", {pointerType:"mouse",clientX:x,clientY:y,bubbles:true,isPrimary:true}));
        if (frames%12===0) window.scrollTo({top:Math.min((frames/12)*420,document.documentElement.scrollHeight-innerHeight),behavior:"instant"});
        frames++;requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    observer?.disconnect();
    intervals.sort((a,b)=>a-b);
    const percentile = p => Math.round(intervals[Math.min(intervals.length-1,Math.floor(intervals.length*p))]*10)/10;
    return {frames:intervals.length,p50Ms:percentile(.5),p95Ms:percentile(.95),longTasks:longTasks.length};
  }, mobile);
}
try {
  for(const viewport of sizes) {
    const mobile=viewport.width<=720;
    const page=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:"reduce"});
    await open(page);
    if(viewport.width===1440) {
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(()=>document.activeElement?.textContent), "Skip to content");
      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(()=>document.activeElement?.id), "main-content");
    }
    await audit(page,"professional",viewport.width);
    await page.locator('#navbar a[href="#projects"]').click();
    await page.waitForFunction(()=>document.querySelector('#navbar a[href="#projects"]').getAttribute("aria-current")==="location");
    await page.locator('#navbar a[href="#header"]').last().click();
    await activatePortrait(page,"developer");
    await audit(page,"developer",viewport.width);
    assert.equal(await threeLoaded(page), false, "No Three.js for reduced motion");
    if(viewport.width===390 || viewport.width===1440) {
      for(let i=0;i<3;i++) await page.locator(".speedometer-dial").click();
      await page.locator("#rally-challenge[open]").waitFor();
      await page.keyboard.press("Escape");
      await page.locator("#rally-challenge").waitFor({state:"detached"});
    }
    // Return through the actual pointer/tap target.
    if(mobile) await page.locator(".portrait-trigger").tap();
    else await page.locator(".portrait-trigger").click();
    await modeReady(page,"professional");
    await page.close();
  }
  // Simulate active backgrounds, not reduced-motion shortcuts.
  for(const viewport of [sizes[4],sizes[2]]) {
    const mobile=viewport.width<=720;
    const page=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1});
    await open(page);
    const load=await page.evaluate(()=>({fcp:Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime??0),localAssetBytes:performance.getEntriesByType("resource").filter(r=>r.name.startsWith(location.origin+"/assets/")).reduce((n,r)=>n+r.encodedBodySize,0)}));
    if(mobile) await page.touchscreen.tap(8,Math.floor(viewport.height*.7));
    metrics.push({width:viewport.width,mode:"professional",...load,...await sampleFrames(page,mobile)});
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    if(!mobile){
      const portrait=page.locator(".portrait-trigger");
      const box=await portrait.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await page.mouse.down();
      await modeReady(page,"developer");
      await page.mouse.up();
    }else await activatePortrait(page,"developer");
    if(mobile) await page.touchscreen.tap(8,Math.floor(viewport.height*.7));
    metrics.push({width:viewport.width,mode:"developer",...await sampleFrames(page,mobile)});
    if(mobile) assert.equal(await threeLoaded(page), false, "No Three.js for mobile");
    await page.close();
  }
  // Optional shader smoke test. Force WebGL on a software-rendered desktop
  // to exercise the material itself, not to benchmark a physical GPU.
  if (process.env.CARBON_GPU_TEST === "1") {
    const page = await browser.newPage({viewport:sizes[4]});
    await open(page, "?carbon=webgl");
    await activatePortrait(page, "developer");
    await page.locator('#navbar a[href="#skills"]').click();
    await page.waitForFunction(() => document.querySelector(".skill[data-carbon-rendered]"), null, {timeout: 45000});
    assert.equal(await threeLoaded(page), true);
    const card = page.locator(".skill[data-carbon-rendered]").first();
    await card.hover();
    const state = await card.evaluate(el => {
      const canvas = document.querySelector(".developer-carbon-canvas");
      const gl = canvas.getContext("webgl2");
      return {
        error: gl.getError(), ignoredByAT: canvas.getAttribute("aria-hidden") === "true",
        transparentCard: getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)",
        // The section itself must not isolate its background above the material.
        aboveCanvas: getComputedStyle(el.closest("section")).zIndex === "auto" &&
          getComputedStyle(el.closest("section")).transform === "none" &&
          Number(getComputedStyle(el.closest("#skills-list")).zIndex) > Number(getComputedStyle(canvas).zIndex),
        heading: el.querySelector("h3").textContent,
        pixels: canvas.width * canvas.height,
      };
    });
    assert.equal(state.error, 0);
    assert.ok(state.ignoredByAT && state.transparentCard && state.aboveCanvas && state.heading);
    assert.ok(state.pixels <= 2_000_000);
    await page.evaluate(() => document.querySelector(".developer-carbon-canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
    await page.waitForFunction(() => !document.querySelector(".developer-carbon-canvas, [data-carbon-rendered]"));
    await activatePortrait(page, "professional");
    assert.equal(await page.locator(".developer-carbon-canvas").count(), 0);
    console.log("GPU smoke: shader compiled, DOM above material, context loss restored CSS, mode exit cleaned up.");
    await page.close();
  }
  console.log(JSON.stringify({browser:browser.version(),results,metrics,errors},null,2));
  assert.deepEqual(errors,[]);
  assert.ok(results.every(r=>!r.violations.length),"Accessibility scan found violations");
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
