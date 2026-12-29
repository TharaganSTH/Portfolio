import { useEffect, useRef } from "react";
import { advancePointerFrame, carbonLight, fieldDot, gridScrollOffset, FIELD_RADIUS, LIGHT_REACH } from "../data/pointerField";
import { listenForTouchTaps } from "../data/touchTap";

const CARBON_CARDS = ".profile-card, .skill, .project, .timeline-card, .education-card, .activity-card, .contact-box, .lab-panel";
const LIGHT_PROPERTIES = ["--carbon-light-x", "--carbon-light-y", "--carbon-light-strength"];
const TOUCH_PULSE_MS = 380;

// One fixed grid canvas, one shared pointer and an optional Three.js material.
// No React state is updated during pointer motion.
export default function InteractiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portfolio = canvas.closest(".portfolio-content");
    const cards = [...portfolio.querySelectorAll(CARBON_CARDS)];
    const litCards = new Set();
    const pointer = { x: 0, y: 0, strength: 0 };
    const target = { x: 0, y: 0, strength: 0 };
    let frame = 0;
    let pulseTimer = 0;
    let width = 0;
    let height = 0;
    const spacing = 32;
    let scrollY = window.scrollY;
    let radius = FIELD_RADIUS;
    // The original Canvas/CSS path stays active on touch, reduced-motion,
    // unsupported WebGL, and if an optional GPU renderer cannot initialize.
    const eligible = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const carbonMode = new URLSearchParams(window.location.search).get("carbon");
    const cssOnly = carbonMode === "css";
    let gpu = null;
    let gpuFailed = false;
    let disposed = false;
    let loadingGPU = false;
    let animateUntil = 0;

    function stopGPU() {
      layoutObserver?.disconnect();
      gpu?.dispose();
      gpu = null;
    }

    function fallbackGPU() {
      gpuFailed = true;
      stopGPU();
      schedule();
    }

    async function configureGPU() {
      if (!eligible.matches || cssOnly) {
        stopGPU();
        schedule();
        return;
      }
      if (gpu || loadingGPU || gpuFailed || disposed || !window.WebGL2RenderingContext) return;
      loadingGPU = true;
      try {
        // Deliberately split the heavy Three.js engine out of the initial
        // professional bundle; it is fetched only on an eligible developer view.
        const { createCarbonRenderer } = await import("../three/carbonRenderer");
        if (!disposed && eligible.matches) {
          gpu = createCarbonRenderer(portfolio, cards, fallbackGPU, { allowSoftware: carbonMode === "webgl" });
          layoutObserver?.observe(portfolio.querySelector("main"));
          cards.forEach(card => layoutObserver?.observe(card));
          schedule();
        }
      } catch {
        fallbackGPU();
      } finally {
        loadingGPU = false;
      }
    }

    function trackTransition(event) {
      if (!gpu || !cards.includes(event.target)) return;
      if (event.propertyName !== "transform" && event.propertyName !== "opacity") return;
      // Keep the shared material in register while reveal/hover transforms run.
      animateUntil = performance.now() + 650;
      schedule();
    }

    function finishTransition(event) {
      if (gpu && cards.includes(event.target) &&
        (event.propertyName === "transform" || event.propertyName === "opacity")) schedule();
    }

    const layoutObserver = "ResizeObserver" in window ? new ResizeObserver(() => {
      if (gpu) schedule();
    }) : null;

    function clearCard(card) {
      LIGHT_PROPERTIES.forEach((property) => card.style.removeProperty(property));
      litCards.delete(card);
    }

    function updateLighting() {
      // Read each rectangle before writing styles, avoiding repeated layout
      // recalculations. Cards farther than the light's reach are not repainted.
      const visible = gpu || pointer.strength > .005 ? cards.map((card) => [card, card.getBoundingClientRect()]) : [];
      if (gpu) {
        try { gpu.render(visible, pointer, width, height); }
        catch { fallbackGPU(); }
      }
      const next = new Set();
      for (const [card, rect] of visible) {
        if (card.dataset.carbonRendered || rect.bottom < -LIGHT_REACH || rect.top > height + LIGHT_REACH) continue;
        const light = carbonLight(rect, pointer);
        if (light.strength < .005) continue;
        next.add(card);
        card.style.setProperty("--carbon-light-x", `${light.x.toFixed(1)}px`);
        card.style.setProperty("--carbon-light-y", `${light.y.toFixed(1)}px`);
        card.style.setProperty("--carbon-light-strength", light.strength.toFixed(3));
        litCards.add(card);
      }
      for (const card of litCards) {
        if (!next.has(card)) clearCard(card);
      }
    }

    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      context.lineJoin = "round";
      const offset = gridScrollOffset(reduced.matches ? 0 : scrollY, spacing);
      const active = pointer.strength > .005;
      const blue = "rgba(109, 201, 255, .055)";
      // Batch all quiet dots into a single path. Only dots inside the cursor
      // radius need individual direction, length and brightness calculations.
      // The quiet grid is now a connected mesh instead of isolated dots.
      context.beginPath();
      function point(x, y) {
        if (active && Math.abs(x - pointer.x) < radius && Math.abs(y - pointer.y) < radius) {
          const warped = fieldDot(x, y, pointer, radius);
          context.lineTo(warped.x, warped.y);
        } else {
          context.lineTo(x, y);
        }
      }

      // Trace each entire line; sample only the portion near the cursor.
      // Both axes share the same displacement function at every intersection.
      function trace(fixed, limit, vertical) {
        const center = vertical ? pointer.y : pointer.x;
        const across = vertical ? pointer.x : pointer.y;
        const start = -spacing;
        const end = limit + spacing;
        context.moveTo(vertical ? fixed : start, vertical ? start : fixed);
        if (active && Math.abs(fixed - across) < radius) {
          const nearStart = Math.max(start, center - radius);
          const nearEnd = Math.min(end, center + radius);
          for (let position = nearStart; position < nearEnd; position += 6) {
            point(vertical ? fixed : position, vertical ? position : fixed);
          }
          if (nearEnd > nearStart) point(vertical ? fixed : nearEnd, vertical ? nearEnd : fixed);
        }
        context.lineTo(vertical ? fixed : end, vertical ? end : fixed);
      }

      for (let x = .5; x <= width + spacing; x += spacing) trace(x, height, true);
      for (let y = .5 - offset; y <= height + spacing; y += spacing) trace(y, width, false);

      // Tint the actual warped lines, rather than painting pins over a second grid.
      if (active) {
        const green = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
        const strength = pointer.strength;
        green.addColorStop(0, `rgba(64, 185, 124, ${.47 * strength + .055})`);
        green.addColorStop(.37, `rgba(58, 160, 107, ${.34 * strength + .055})`);
        green.addColorStop(.72, `rgba(45, 123, 91, ${.13 * strength + .055})`);
        green.addColorStop(1, blue);
        context.strokeStyle = green;
      } else {
        context.strokeStyle = blue;
      }
      context.lineWidth = 1;
      context.stroke();

      if (!active) return;
      // Short junction accents are part of the warped mesh, not long floating pins.
      context.beginPath();
      for (let y = .5 - offset; y <= height; y += spacing) {
        for (let x = .5; x <= width; x += spacing) {
          if (Math.abs(x - pointer.x) >= radius || Math.abs(y - pointer.y) >= radius) continue;
          const dot = fieldDot(x, y, pointer, radius);
          if (dot.influence < .23) continue;
          context.moveTo(dot.x - dot.dx, dot.y - dot.dy);
          // Keep the exact center visible even though it has no direction.
          context.lineTo(dot.x + dot.dx + .01, dot.y + dot.dy);
        }
      }
      context.strokeStyle = `rgba(80, 192, 130, ${.45 * pointer.strength})`;
      context.lineWidth = 1.25;
      context.stroke();
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      // A viewport-sized canvas, capped at 1.5x pixel density, stays inexpensive.
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      radius = Math.min(FIELD_RADIUS, Math.max(110, width * .4));
      if (context) {
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        canvas.dataset.ready = "true";
      }
      draw();
      schedule();
    }

    function render() {
      frame = 0;
      if (document.hidden) return;
      // Ease into the target, and stop requesting frames once it settles.
      // Only light strength eases; both grid and carbon coordinates follow
      // the exact latest position on the next display frame.
      Object.assign(pointer, advancePointerFrame(pointer, target));
      draw();
      updateLighting();
      if (pointer.strength !== target.strength || (gpu && performance.now() < animateUntil)) schedule();
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render);
    }

    function clearPulse() {
      window.clearTimeout(pulseTimer);
      pulseTimer = 0;
    }

    function tap({ x, y }) {
      // A touch has no hovering cursor. Keep the light at the actual tap
      // location briefly and let the existing easing fade both materials.
      clearPulse();
      pointer.x = target.x = x;
      pointer.y = target.y = y;
      pointer.strength = Math.min(pointer.strength, .2);
      target.strength = .9;
      schedule();
      pulseTimer = window.setTimeout(() => {
        pulseTimer = 0;
        target.strength = 0;
        schedule();
      }, TOUCH_PULSE_MS);
    }

    function move(event) {
      if (reduced.matches || event.pointerType === "touch") return;
      clearPulse();
      if (!target.strength && pointer.strength === 0) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
      target.x = event.clientX;
      target.y = event.clientY;
      target.strength = 1;
      schedule();
    }

    function leave(event) {
      // Touch pointerleave is emitted immediately after pointerup; it must
      // not cut off the pulse that was just triggered by a valid tap.
      if (event?.pointerType === "touch") return;
      clearPulse();
      target.strength = 0;
      schedule();
    }

    function reset() {
      clearPulse();
      cancelAnimationFrame(frame);
      frame = 0;
      pointer.strength = target.strength = 0;
      target.x = pointer.x;
      target.y = pointer.y;
      for (const card of litCards) clearCard(card);
      draw();
    }

    function onScroll() {
      scrollY = window.scrollY;
      if (!reduced.matches) schedule();
    }

    function onVisibility() {
      if (document.hidden) reset();
      else schedule();
    }

    resize();
    configureGPU();
    eligible.addEventListener("change", configureGPU);
    portfolio.addEventListener("transitionrun", trackTransition);
    portfolio.addEventListener("transitionend", finishTransition);
    portfolio.addEventListener("transitioncancel", finishTransition);
    const stopTouchTaps = listenForTouchTaps({
      within: portfolio,
      shouldAnimate: () => !reduced.matches && !document.hidden,
      onTap: tap,
    });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", reset);

    return () => {
      disposed = true;
      eligible.removeEventListener("change", configureGPU);
      portfolio.removeEventListener("transitionrun", trackTransition);
      portfolio.removeEventListener("transitionend", finishTransition);
      portfolio.removeEventListener("transitioncancel", finishTransition);
      layoutObserver?.disconnect();
      stopGPU();
      stopTouchTaps();
      clearPulse();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", reset);
      for (const card of litCards) clearCard(card);
    };
  }, []);

  return <canvas ref={canvasRef} className="developer-interactive-background" aria-hidden="true" />;
}
