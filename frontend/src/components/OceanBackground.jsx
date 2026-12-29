import { useEffect, useRef } from "react";
import { createWaterField, disturbWater, oceanColor, stepWater, waterReflection } from "../data/waterField";
import { listenForTouchTaps } from "../data/touchTap";
import { pointerSamples, samplePointerPath } from "../data/pointerField";

const FRAME_INTERVAL = 1000 / 30;
const DESKTOP_FRAME_INTERVAL = 1000 / 60;
const WAKE_STEPS = 150;
const TOUCH_RIPPLE_STEPS = 90;

export default function OceanBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let field;
    let image;
    let base;
    let cssWidth = 1;
    let cssHeight = 1;
    let scrollY = window.scrollY;
    let baseDirty = true;
    let previousPoint = null;
    let remaining = 0;
    let frame = 0;
    let lastFrame = 0;
    let desktopWake = false;

    function refreshBase() {
      const { width, height } = field;
      const phase = reduced.matches ? 0 : scrollY * .7;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const [r, g, b] = oceanColor(x * cssWidth / width, y * cssHeight / height + phase);
          const i = (y * width + x) * 4;
          base[i] = r;
          base[i + 1] = g;
          base[i + 2] = b;
          base[i + 3] = 255;
        }
      }
      baseDirty = false;
    }

    function draw() {
      if (!field) return;
      if (baseDirty) refreshBase();
      image.data.set(base);
      if (remaining > 0) {
        const { width, height } = field;
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const i = y * width + x;
            const reflection = waterReflection(field, i);
            const p = i * 4;
            image.data[p] += reflection;
            image.data[p + 1] += reflection * .73;
            image.data[p + 2] += reflection * .4;
          }
        }
      }
      ctx.putImageData(image, 0, 0);
      canvas.dataset.ready = "true";
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render);
    }

    function render(time) {
      frame = 0;
      if (document.hidden) return;
      const interval = desktopWake ? DESKTOP_FRAME_INTERVAL : FRAME_INTERVAL;
      if (remaining && time - lastFrame < interval - 1) {
        schedule();
        return;
      }
      lastFrame = time;
      // Desktop renders each half-step at ~60fps for a more responsive wake;
      // touch keeps the cheaper 30fps rendering and the same simulation speed.
      const steps = desktopWake ? 1 : 2;
      if (remaining) {
        // Two stable simulation steps at ~30 rendered frames per second.
        for (let i = 0; i < steps; i++) stepWater(field);
      }
      draw();
      if (remaining) {
        remaining = Math.max(0, remaining - steps);
        if (!remaining) {
          field.current.fill(0);
          field.previous.fill(0);
        }
        schedule();
      }
    }

    function resize() {
      cssWidth = Math.max(1, canvas.clientWidth);
      cssHeight = Math.max(1, canvas.clientHeight);
      // Simulate on a lower-resolution grid, then let the browser smoothly
      // scale the reflection. The cap limits CPU and memory on large displays.
      const resolution = Math.max(4, Math.sqrt(cssWidth * cssHeight / 52000));
      canvas.width = Math.max(8, Math.ceil(cssWidth / resolution));
      canvas.height = Math.max(8, Math.ceil(cssHeight / resolution));
      field = createWaterField(canvas.width, canvas.height);
      image = ctx.createImageData(canvas.width, canvas.height);
      base = new Uint8ClampedArray(image.data.length);
      baseDirty = true;
      previousPoint = null;
      remaining = 0;
      draw();
    }

    function move(event) {
      if (reduced.matches || event.pointerType === "touch" || !field) return;
      desktopWake = true;
      let deposited = false;
      for (const sample of pointerSamples(event)) {
        const point = { x: sample.clientX, y: sample.clientY };
        const from = previousPoint ?? point;
        const distance = Math.hypot(point.x - from.x, point.y - from.y);
        if (previousPoint && distance < 4) continue;
        // Deposit impulses along the travelled path instead of making a single
        // ring follow the mouse. The departing cursor leaves a rippling wake.
        const positions = samplePointerPath(from, point);
        // More closely spaced samples keep the wake connected without
        // increasing its overall brightness on rapid movements.
        const impulse = previousPoint ? .72 * Math.min(1, distance / (positions.length * 12)) : .35;
        for (const position of positions) {
          const x = position.x * field.width / cssWidth;
          const y = position.y * field.height / cssHeight;
          disturbWater(field, x, y, impulse, 2.5);
        }
        previousPoint = point;
        deposited = true;
      }
      if (deposited) {
        remaining = WAKE_STEPS;
        schedule();
      }
    }

    function tap({ x, y }) {
      if (!field) return;
      // One circular disturbance, not a continuous finger trail while the
      // visitor is scrolling. The original damped wave solver does the rest.
      desktopWake = false;
      previousPoint = null;
      disturbWater(field, x * field.width / cssWidth, y * field.height / cssHeight, 1.2, 3);
      remaining = Math.max(remaining, TOUCH_RIPPLE_STEPS);
      schedule();
    }

    function leave() {
      // Existing waves keep travelling and settle naturally.
      previousPoint = null;
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      previousPoint = null;
      remaining = 0;
      field?.current.fill(0);
      field?.previous.fill(0);
      baseDirty = true;
      if (!document.hidden) draw();
    }

    function onScroll() {
      scrollY = window.scrollY;
      if (reduced.matches) return;
      baseDirty = true;
      schedule();
    }

    function onVisibility() {
      if (document.hidden) reset();
      else schedule();
    }

    resize();
    const stopTouchTaps = listenForTouchTaps({
      within: canvas.closest(".portfolio-content"),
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
      stopTouchTaps();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", reset);
    };
  }, []);

  return <canvas ref={canvasRef} className="professional-ocean-background" aria-hidden="true" />;
}
