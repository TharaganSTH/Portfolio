import { useCallback, useEffect, useRef, useState } from "react";

export const HOLD_MS = 2200;
export const BLEED_START = 0.4;

// Progress belongs to the portrait, not App: the rest of the page need not
// re-render sixty times per second.
export default function usePortraitHold({ enabled, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(0);
  const active = useRef(null);
  const frame = useRef(0);
  const portrait = useRef(null);

  const cancel = useCallback(() => {
    active.current = null;
    cancelAnimationFrame(frame.current);
    setHolding(false);
    setProgress(0);
  }, []);

  useEffect(() => {
    const blur = () => cancel();
    const visibility = () => { if (document.hidden) cancel(); };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(frame.current);
      active.current = null;
    };
  }, [cancel]);

  // Passive hint: occasional short distortion, alternating with a preview.
  // Pause while holding, when the portrait is offscreen, and for reduced motion.
  useEffect(() => {
    if (!enabled || holding || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer, clearTimer, sequence = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        const rect = portrait.current?.getBoundingClientRect();
        if (!document.hidden && rect && rect.bottom > 0 && rect.top < window.innerHeight) {
          sequence += 1;
          setHint(sequence % 2 ? 1 : 2);
          clearTimer = window.setTimeout(() => setHint(0), 280);
        }
        schedule();
      }, 4000 + Math.random() * 2000);
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }, [enabled, holding]);

  function start(event) {
    if (!enabled || active.current || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started: performance.now() };
    setHint(0);
    setHolding(true);
    setProgress(0);

    function tick(now) {
      if (!active.current) return;
      const next = Math.min((now - active.current.started) / HOLD_MS, 1);
      setProgress(next);
      if (next >= 1) {
        cancel();
        onComplete();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }

  function move(event) {
    const press = active.current;
    if (press?.id === event.pointerId &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) > 24) cancel();
  }

  function end(event) {
    if (active.current?.id === event.pointerId) cancel();
  }

  return { portrait, progress, holding, hint: enabled && !holding ? hint : 0, start, move, end, cancel };
}
