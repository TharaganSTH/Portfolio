import { useEffect, useRef } from "react";
import { carbonLight, fieldDot, FIELD_RADIUS, LIGHT_REACH } from "../data/pointerField";

const CARBON_CARDS = ".profile-card, .skill, .project, .timeline-card, .education-card, .activity-card, .contact-box, .lab-panel";
const LIGHT_PROPERTIES = ["--carbon-light-x", "--carbon-light-y", "--carbon-light-strength"];

// One fixed, decorative canvas and one shared pointer. Neither effect requires
// changing React state on every mouse event or installing a 3D library.
export default function InteractiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...canvas.closest(".portfolio-content").querySelectorAll(CARBON_CARDS)];
    const litCards = new Set();
    const pointer = { x: 0, y: 0, strength: 0 };
    const target = { x: 0, y: 0, strength: 0 };
    let frame = 0;
    let width = 0;
    let height = 0;
    let spacing = 24;
    let radius = FIELD_RADIUS;

    function clearCard(card) {
      LIGHT_PROPERTIES.forEach((property) => card.style.removeProperty(property));
      litCards.delete(card);
    }

    function updateLighting() {
      // Read each rectangle before writing styles, avoiding repeated layout
      // recalculations. Cards farther than the light's reach are not repainted.
      const visible = pointer.strength > .005 ? cards.map((card) => [card, card.getBoundingClientRect()]) : [];
      const next = new Set();
      for (const [card, rect] of visible) {
        if (rect.bottom < -LIGHT_REACH || rect.top > height + LIGHT_REACH) continue;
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
      const activeDots = [[], [], [], []];
      // Batch all quiet dots into a single path. Only dots inside the cursor
      // radius need individual direction, length and brightness calculations.
      context.beginPath();
      for (let y = spacing / 2; y < height; y += spacing) {
        for (let x = spacing / 2; x < width; x += spacing) {
          if (pointer.strength > .005 && Math.abs(x - pointer.x) < radius && Math.abs(y - pointer.y) < radius) {
            const dot = fieldDot(x, y, pointer, radius);
            if (dot.influence > .015) {
              activeDots[Math.min(3, Math.floor(dot.influence * 4))].push(dot);
              continue;
            }
          }
          context.rect(x - .65, y - .65, 1.3, 1.3);
        }
      }
      context.fillStyle = "rgba(98, 150, 181, .28)";
      context.fill();

      const colors = ["#47799d", "#539bd2", "#68c1f6", "#a0e1ff"];
      activeDots.forEach((dots, index) => {
        if (!dots.length) return;
        context.beginPath();
        for (const dot of dots) {
          context.moveTo(dot.x - dot.dx, dot.y - dot.dy);
          // Keep the exact center visible even though it has no direction.
          context.lineTo(dot.x + dot.dx + .01, dot.y + dot.dy);
        }
        context.strokeStyle = colors[index];
        context.lineWidth = 1.3 + index * .22;
        context.stroke();
      });
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      // A viewport-sized canvas, capped at 1.5x pixel density, stays inexpensive.
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      spacing = Math.max(22, Math.ceil(Math.sqrt(width * height / 4200)));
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
      for (const key of ["x", "y", "strength"]) {
        const difference = target[key] - pointer[key];
        pointer[key] += Math.abs(difference) < (key === "strength" ? .005 : .25) ? difference : difference * .27;
      }
      draw();
      updateLighting();
      if (pointer.x !== target.x || pointer.y !== target.y || pointer.strength !== target.strength) schedule();
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render);
    }

    function move(event) {
      if (reduced.matches || event.pointerType === "touch") return;
      if (!target.strength && pointer.strength === 0) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
      target.x = event.clientX;
      target.y = event.clientY;
      target.strength = 1;
      schedule();
    }

    function leave() {
      target.strength = 0;
      schedule();
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer.strength = target.strength = 0;
      target.x = pointer.x;
      target.y = pointer.y;
      for (const card of litCards) clearCard(card);
      draw();
    }

    function onScroll() {
      if (pointer.strength > 0 || target.strength > 0) schedule();
    }

    function onVisibility() {
      if (document.hidden) reset();
    }

    resize();
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", reset);

    return () => {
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
