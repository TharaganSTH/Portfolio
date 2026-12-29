import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { transitionTiming, DEVELOPER_BOOT_STAGES } from "../src/data/modeTransition.js";
import projectArchitecture from "../src/data/projectArchitecture.js";
import { advancePointerFrame, carbonLight, fieldDot, gridScrollOffset, pointerInfluence, pointerSamples, samplePointerPath, FIELD_RADIUS, LIGHT_REACH } from "../src/data/pointerField.js";
import { createWaterField, disturbWater, oceanColor, stepWater, waterReflection } from "../src/data/waterField.js";
import { createTouchTapTracker, TAP_MAX_DISTANCE, TAP_MAX_DURATION } from "../src/data/touchTap.js";

import { DEFAULT_SITE_URL, normalizeSiteUrl, replaceSiteUrl } from "../scripts/site-metadata.mjs";

test("social metadata is generated using a canonical deployment URL", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const output = replaceSiteUrl(html, DEFAULT_SITE_URL);
  assert.ok(!output.includes("%SITE_URL%"));
  assert.ok(output.includes('rel="canonical" href="https://tharagan-portfolio.vercel.app/"'));
  assert.ok(output.includes('content="https://tharagan-portfolio.vercel.app/Graph-Image-me.png"'));
  assert.ok(replaceSiteUrl(html,"https://example.org/portfolio/").includes("https://example.org/portfolio/Graph-Image-me.png"));
  for (const invalid of ["javascript:alert(1)", "https://user:password@example.org", "https://example.org/?q=x", "https://example.org/#a"]) {
    assert.throws(() => normalizeSiteUrl(invalid));
  }
});

test("responsive image variants meet the portfolio asset budget", () => {
  const asset = (name) => readFileSync(new URL("../src/assets/optimized/" + name, import.meta.url));
  let total = 0;
  for (const name of ["portrait-professional-480.webp", "portrait-professional-960.webp",
    "portrait-developer-480.webp", "portrait-developer-960.webp", "logo-professional.webp", "logo-developer.webp"]) {
    const bytes = asset(name);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", name);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", name);
    assert.ok(bytes.length < 150_000, name);
    total += bytes.length;
  }
  assert.ok(total < 350_000, "all six WebP variants together must stay under 350 kB");
});

test("mobile background only responds to intentional single-finger taps", () => {
  const tracker = createTouchTapTracker();
  const event = (overrides = {}) => ({
    pointerType: "touch", isPrimary: true, pointerId: 1,
    clientX: 50, clientY: 100, timeStamp: 100,
    ...overrides,
  });

  tracker.start(event());
  assert.deepEqual(tracker.end(event({ clientX: 52, clientY: 98, timeStamp: 180 })), { x: 52, y: 98 });
  assert.equal(tracker.end(event()), null);

  // A page scroll or swipe is cancelled even if the finger returns to its origin.
  tracker.start(event());
  tracker.move(event({ clientY: 100 + TAP_MAX_DISTANCE + 1, timeStamp: 130 }));
  assert.equal(tracker.end(event({ timeStamp: 180 })), null);

  // Long holds are reserved for the portrait and rally logo.
  tracker.start(event());
  assert.equal(tracker.end(event({ timeStamp: 100 + TAP_MAX_DURATION + 1 })), null);

  tracker.start(event());
  tracker.cancel();
  assert.equal(tracker.end(event({ timeStamp: 180 })), null);

  // Pinch/multi-touch, mouse input, and a different pointer cannot create a ripple.
  tracker.start(event());
  tracker.start(event({ pointerId: 2, isPrimary: false }));
  assert.equal(tracker.end(event({ timeStamp: 180 })), null);
  tracker.start(event({ pointerType: "mouse" }));
  assert.equal(tracker.end(event({ pointerType: "mouse", timeStamp: 180 })), null);
  tracker.start(event());
  assert.equal(tracker.end(event({ pointerId: 2, timeStamp: 180 })), null);
  tracker.cancel();
});

test("professional text keeps readable contrast over even the darkest water reflection", () => {
  const css = readFileSync(new URL("../src/styles/professional-background.css", import.meta.url), "utf8");
  function luminance(rgb) {
    const channel = rgb.map((value) => {
      const s = value / 255;
      return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
    });
    return channel[0] * .2126 + channel[1] * .7152 + channel[2] * .0722;
  }
  function color(name) {
    const hex = css.match(new RegExp(`--${name}: #([0-9a-f]{6})`, "i"))[1];
    return hex.match(/../g).map((pair) => parseInt(pair, 16));
  }
  // The water solver's base minimum and maximum negative reflection.
  const darkestWater = luminance([159, 199, 230]);
  for (const name of ["text", "text-h", "muted", "accent-dark", "primary", "primary-hover"]) {
    assert.ok((darkestWater + .05) / (luminance(color(name)) + .05) >= 4.5, name);
  }
});

import {
  RALLY_IGNITION_STAGES, RALLY_BOOT_MS, RALLY_TAP_WINDOW_MS, RALLY_LIGHT_COUNT,
  RALLY_GO_MIN_MS, RALLY_GO_MAX_MS, rallyTap, rallySchedule, rallyResult, validRallyBest,
} from "../src/data/rallyChallenge.js";

test("rally secret requires three activations in one quick window", () => {
  let press = rallyTap({ count: 0, startedAt: 0 }, 100);
  assert.equal(press.unlocked, false);
  press = rallyTap(press, 650);
  assert.equal(press.count, 2);
  press = rallyTap(press, 1300);
  assert.equal(press.unlocked, true);
  assert.equal(press.count, 0);
  const first = rallyTap(press, 2000);
  const late = rallyTap(first, 2000 + RALLY_TAP_WINDOW_MS + 1);
  assert.equal(late.unlocked, false);
  assert.equal(late.count, 1);
});

test("rally ignition and randomized start signals follow their intended sequence", () => {
  assert.ok(RALLY_IGNITION_STAGES.every((stage, i) => i === 0 || stage.at > RALLY_IGNITION_STAGES[i - 1].at));
  assert.ok(RALLY_BOOT_MS > RALLY_IGNITION_STAGES.at(-1).at);
  const quick = rallySchedule(0);
  const slow = rallySchedule(1);
  assert.equal(quick.lights.length, RALLY_LIGHT_COUNT);
  assert.deepEqual(quick.lights.map((light) => light.count), [1, 2, 3, 4, 5]);
  assert.ok(quick.lights.every((light, i) => i === 0 || light.at > quick.lights[i - 1].at));
  assert.equal(quick.goAt - quick.lights.at(-1).at, RALLY_GO_MIN_MS);
  assert.equal(slow.goAt - slow.lights.at(-1).at, RALLY_GO_MAX_MS);
  assert.ok(rallySchedule(.6).goAt > quick.goAt && rallySchedule(.6).goAt < slow.goAt);
});

test("early starts never record a time, valid results update only the faster personal best", () => {
  assert.deepEqual(rallyResult("countdown", null, 900, 200), { phase: "false-start", time: null, best: 200, newBest: false });
  assert.equal(rallyResult("go", null, 1100, null).phase, "false-start");
  assert.equal(rallyResult("go", 1100, 1099, null).phase, "false-start");
  assert.deepEqual(rallyResult("go", 1000, 1182.4, null), { phase: "result", time: 182, best: 182, newBest: true });
  assert.deepEqual(rallyResult("go", 1000, 1285, 182), { phase: "result", time: 285, best: 182, newBest: false });
  assert.equal(rallyResult("go", 1000, 1170, 182).best, 170);
  assert.equal(rallyResult("result", null, 1300, 182), null);
  assert.equal(validRallyBest("182"), 182);
  for (const invalid of [null, undefined, "", 0, -5, "NaN", Infinity, 182.5]) assert.equal(validRallyBest(invalid), null);
});

test("fast pointer changes update the grid and carbon position on the same frame", () => {
  const pointer = { x: 10, y: 20, strength: .5 };
  const target = { x: 1400, y: 850, strength: 1 };
  const next = advancePointerFrame(pointer, target);
  assert.deepEqual([next.x, next.y], [target.x, target.y]);
  assert.ok(next.strength > .5 && next.strength < 1);
  const faded = advancePointerFrame({ ...next, strength: .002 }, { ...target, strength: 0 });
  assert.equal(faded.strength, 0);
});

test("fast mouse movement preserves a connected water wake and latest sample", () => {
  const from = { x: 20, y: 40 };
  const to = { x: 620, y: 340 };
  const samples = samplePointerPath(from, to);
  assert.deepEqual(samples.at(-1), to);
  let previous = from;
  for (const point of samples) {
    assert.ok(Math.hypot(point.x - previous.x, point.y - previous.y) <= 8.00001);
    previous = point;
  }
  assert.equal(samplePointerPath(from, { x: 3000, y: 4000 }).length, 128);
  const event = { clientX: 71, clientY: 81, getCoalescedEvents: () => [{ clientX: 30, clientY: 40 }, { clientX: 50, clientY: 60 }] };
  assert.deepEqual(pointerSamples(event).map((sample) => sample.clientX), [30, 50, 71]);
  assert.deepEqual(pointerSamples({ clientX: 5, clientY: 6 }), [{ clientX: 5, clientY: 6 }]);
});

test("cursor field is local, directional and returns to its static grid", () => {
  const pointer = { x: 100, y: 100, strength: 1 };
  const near = fieldDot(120, 100, pointer);
  assert.ok(near.x > 120 && near.dx > 0 && near.dy === 0);
  assert.ok(Math.hypot(near.dx, near.dy) * 2 <= 2.7);
  const center = fieldDot(100, 100, pointer);
  assert.equal(center.x, 100);
  assert.ok(Math.abs(fieldDot(100.01, 100, pointer).x - center.x) < .03);
  assert.ok(near.influence > fieldDot(190, 100, pointer).influence);
  assert.equal(fieldDot(100 + FIELD_RADIUS, 100, pointer).influence, 0);
  assert.equal(fieldDot(120, 100, { ...pointer, strength: 0 }).influence, 0);
  assert.equal(pointerInfluence(0), 1);
  assert.equal(pointerInfluence(FIELD_RADIUS), 0);
});

test("grid phase follows document scroll and wraps without a seam", () => {
  assert.equal(gridScrollOffset(0), 0);
  assert.equal(gridScrollOffset(21), 21);
  assert.equal(gridScrollOffset(53), 21);
  assert.equal(gridScrollOffset(-1), 31);
});

test("a disturbance produces a spreading, damped water wake", () => {
  const field = createWaterField(64, 48);
  const at = (x, y) => y * field.width + x;
  disturbWater(field, 32, 24, 1, 2.5);
  assert.equal(field.current[at(38, 24)], 0);
  assert.ok(field.current[at(32, 24)] > 0);
  for (let i = 0; i < 16; i++) stepWater(field);
  assert.ok(Math.abs(field.current[at(38, 24)]) > .0001);
  assert.ok(field.current.every(Number.isFinite));
  const peak = Math.max(...field.current.map(Math.abs));
  for (let i = 0; i < 160; i++) stepWater(field);
  assert.ok(Math.max(...field.current.map(Math.abs)) < peak);
  const color = oceanColor(100, 200);
  assert.ok(color[0] < color[1] && color[1] < color[2]);
  assert.ok(Math.abs(waterReflection(field, at(32, 24))) <= 24);
});

test("carbon glare shares the viewport cursor and fades across card gaps", () => {
  const card = { left: 100, top: 100, width: 300, height: 200 };
  const inside = carbonLight(card, { x: 150, y: 130, strength: 1 });
  assert.deepEqual(inside, { x: 50, y: 30, strength: 1 });
  const outside = carbonLight(card, { x: 70, y: 150, strength: 1 });
  assert.ok(outside.x < 0 && outside.strength > 0 && outside.strength < 1);
  assert.equal(carbonLight(card, { x: 100 - LIGHT_REACH, y: 150, strength: 1 }).strength, 0);
  assert.equal(carbonLight(card, { x: 150, y: 130, strength: 0 }).strength, 0);
});

test("transition milestones are ordered and swap before the name is shown", () => {
  for (const target of ["developer", "professional"]) {
    for (const reduced of [false, true]) {
      const timing = transitionTiming(target, reduced);
      assert.ok(timing.swapAt > 0 && timing.swapAt < timing.duration);
      assert.ok(timing.stages.every((stage, index) => index === 0 || stage.at > timing.stages[index - 1].at));
      assert.ok(timing.stages.at(-1).at < timing.duration);
      assert.ok(timing.swapAt < timing.stages.find((stage) => stage.id === "identity").at);
    }
  }
  assert.deepEqual(DEVELOPER_BOOT_STAGES.map((stage) => stage.id), ["boot", "mount", "identity", "online"]);
  assert.equal(DEVELOPER_BOOT_STAGES.at(-1).progress, 100);
});

test("all six documented projects have a complete conceptual architecture", () => {
  assert.equal(Object.keys(projectArchitecture).length, 6);
  for (const architecture of Object.values(projectArchitecture)) {
    assert.ok(architecture.stages.length >= 3);
    assert.ok(architecture.stages.every((stage) => stage.title && stage.role && stage.description));
    assert.ok(architecture.input && architecture.processing && architecture.output && architecture.checks.length >= 3);
  }
});

test("developer-only views render without changing professional content", async (t) => {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: "custom" });
  t.after(() => vite.close());
  async function render(name, props = {}) {
    const { default: Component } = await vite.ssrLoadModule("/src/components/" + name + ".jsx");
    return renderToStaticMarkup(React.createElement(Component, props));
  }

  await t.test("decorative cursor field does not intercept page interaction", async () => {
    const markup = await render("InteractiveBackground");
    assert.ok(markup.includes('class="developer-interactive-background"'));
    assert.ok(markup.includes('aria-hidden="true"'));
    assert.ok(markup.includes("<canvas"));
  });

  await t.test("professional ocean is a separate decorative canvas", async () => {
    const markup = await render("OceanBackground");
    assert.ok(markup.includes('class="professional-ocean-background"'));
    assert.ok(markup.includes('aria-hidden="true"'));
    assert.ok(!markup.includes("developer-interactive-background"));
  });

  await t.test("rally unlock controls and ignition are exclusive to developer mode", async () => {
    const handler = () => {};
    const developerNav = await render("Navbar", { mode: "developer", activeSection: "header", onSwitch: handler, onRallyOpen: handler });
    const professionalNav = await render("Navbar", { mode: "professional", activeSection: "header", onSwitch: handler, onRallyOpen: handler });
    assert.ok(developerNav.includes("rally-logo") && developerNav.includes("Hold Space"));
    assert.ok(!developerNav.includes('class="mode-return"') && !developerNav.includes("Professional mode"));
    assert.ok(professionalNav.includes('aria-label="Home"') && !professionalNav.includes("rally-logo"));
    assert.ok(professionalNav.includes("logo-professional.webp") && !professionalNav.includes("logo-developer.webp"));
    assert.ok(developerNav.includes("logo-developer.webp") && !developerNav.includes("logo-professional.webp"));
    const developerProgress = await render("ScrollProgress", { mode: "developer", onRallyOpen: handler });
    const professionalProgress = await render("ScrollProgress", { mode: "professional", onRallyOpen: handler });
    assert.ok(developerProgress.includes('aria-haspopup="dialog"') && developerProgress.includes("Activate three times"));
    assert.ok(!developerProgress.includes("rally-easter-egg"));
    assert.ok(professionalProgress.includes("scroll-ring") && !professionalProgress.includes("hidden detail"));
    const boot = await render("RallyChallenge", { onClose: handler });
    assert.ok(boot.includes("<dialog") && boot.includes('id="rally-challenge"') && boot.includes("ECU INITIALIZING"));
    assert.ok(boot.includes("RALLY SYSTEM ACTIVE") && boot.includes("Exit rally challenge"));
  });

  await t.test("project reports", async () => {
    const developer = await render("Projects", { mode: "developer" });
    const professional = await render("Projects", { mode: "professional" });
    assert.equal((developer.match(/class="architecture-report"/g) || []).length, 6);
    assert.equal((developer.match(/Engineering checks to verify/g) || []).length, 6);
    assert.ok(!professional.includes("architecture-report"));
    assert.ok(professional.includes("Disease NER"));
    assert.ok(professional.includes("Dual-Mode Developer Portfolio"));
    const publicUrls = [
      "https://github.com/TharaganSTH/SynonymNERmodel",
      "https://github.com/TharaganSTH/ExtensionFE",
      "https://github.com/TharaganSTH/Portfolio",
    ].sort();
    for (const markup of [professional, developer]) {
      const industryCards = markup.split('<div class="project"').filter((card) =>
        card.includes("Acumen Intelligence — Internal Application")
      );
      assert.equal(industryCards.length, 2);
      assert.ok(industryCards.some((card) => card.includes("Client Review &amp; Feedback Portal")));
      assert.ok(industryCards.some((card) => card.includes("Customer Relationship Management Application")));
      for (const card of industryCards) {
        assert.ok(card.includes("Project overview"));
        assert.ok(!card.includes('class="architecture-report"'));
        assert.ok(!card.includes('class="project-actions"'));
        assert.ok(!card.includes("href="));
      }

      const repositoryLinks = [...markup.matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)].map((match) => match[1]).sort();
      assert.deepEqual(repositoryLinks, publicUrls);
    }
  });

  await t.test("career log", async () => {
    const developer = await render("Experience", { mode: "developer" });
    const professional = await render("Experience", { mode: "professional" });
    assert.equal((developer.match(/class="system-log-entry"/g) || []).length, 3);
    assert.equal((developer.match(/class="log-channel"/g) || []).length, 13);
    assert.ok(developer.indexOf("AccuTech") < developer.indexOf("Rockland"));
    assert.ok(professional.includes("timeline-list") && !professional.includes("system-log"));
  });

  await t.test("mode-specific footer and disabled rev demo", async () => {
    const footer = await render("Footer", { mode: "developer", onSwitch: () => {} });
    assert.ok(footer.includes("Exit Developer Mode") && footer.includes("React / Vite"));
    assert.ok((await render("Footer", { mode: "professional" })).includes("build something meaningful."));
    const lab = await render("EngineeringLab");
    assert.ok(lab.includes("Connected systems") && !lab.includes("rev-pedal"));
  });

  await t.test("portrait HUD is developer-only", async () => {
    const props = { ready: true, onSwitch: () => {} };
    const developer = await render("PortraitReveal", { ...props, mode: "developer" });
    const professional = await render("PortraitReveal", { ...props, mode: "professional" });
    assert.ok(developer.includes("portrait-hud") && developer.includes("PROFILE FRAME"));
    assert.ok(developer.includes('class="portrait-return-action"') && developer.includes("Return to Professional"));
    assert.ok(!developer.includes("portrait-return-copy") && !developer.includes("Click or tap the portrait"));
    assert.equal((developer.match(/id="portrait-hint"/g) || []).length, 1);
    assert.ok(!professional.includes("portrait-hud") && !professional.includes("portrait-return-action"));
    assert.ok(professional.includes("Press &amp; hold to reveal"));
    // Initial professional markup must not trigger requests for developer photos.
    assert.ok(!professional.includes("portrait-developer-480.webp") && !professional.includes("portrait-developer-960.webp"));
    assert.ok(developer.includes("portrait-developer-480.webp") && developer.includes("portrait-developer-960.webp"));
    assert.ok(professional.includes("portrait-professional-480.webp") && professional.includes("portrait-professional-960.webp"));
    assert.ok(professional.includes('sizes="(max-width: 900px) 260px, 320px"'));
    assert.ok(professional.includes('fetchPriority="high"') || professional.includes('fetchpriority="high"'));
  });

  await t.test("all developer boot stages and the original professional return", async () => {
    for (const stage of DEVELOPER_BOOT_STAGES) {
      const transition = { target: "developer", stage: stage.id, reduced: false, duration: 2850 };
      const markup = await render("ModeTransition", { transition });
      assert.ok(markup.includes("developer-boot") && markup.includes(stage.progress + "%"));
      if (["identity", "online"].includes(stage.id)) {
        assert.ok(markup.includes("Tharagan") && markup.includes("Sivanesathurai."));
      } else {
        assert.ok(!markup.includes("boot-identity"));
      }
    }
    const professional = await render("ModeTransition", { transition: { target: "professional", stage: "identity", reduced: false, duration: 1850 } });
    assert.ok(professional.includes("Professional workspace ready") && !professional.includes("developer-boot"));
  });
});
