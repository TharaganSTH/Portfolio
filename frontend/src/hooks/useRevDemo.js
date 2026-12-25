import { useCallback, useEffect, useRef, useState } from "react";

// A fictional engine response, not a physical engine model.
export const IDLE_RPM = 850;
export const MAX_RPM = 6800;

export function nextRpm(current, pressed, elapsedSeconds) {
  const target = pressed ? MAX_RPM : IDLE_RPM;
  const rate = pressed ? 2.8 : 3.8;
  const dt = Math.max(0, Math.min(elapsedSeconds, 0.05));
  const next = target + (current - target) * Math.exp(-rate * dt);
  return Math.abs(target - next) < 10 ? target : next;
}

export default function useRevDemo() {
  const [rpm, setRpm] = useState(IDLE_RPM);
  const [pressed, setPressed] = useState(false);
  const rpmRef = useRef(IDLE_RPM);
  const inputRef = useRef(null);
  const frameRef = useRef(null);
  const pulseRef = useRef(null);

  const animate = useCallback(() => {
    if (frameRef.current !== null) return;
    let previousTime = performance.now();

    const tick = (time) => {
      const accelerating = inputRef.current !== null;
      rpmRef.current = nextRpm(rpmRef.current, accelerating, (time - previousTime) / 1000);
      previousTime = time;
      setRpm(Math.round(rpmRef.current));

      const target = accelerating ? MAX_RPM : IDLE_RPM;
      // Stop scheduling frames at idle or maximum revs.
      frameRef.current = rpmRef.current === target ? null : requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
  }, []);

  const release = useCallback((source) => {
    if (inputRef.current === null || (source !== undefined && source !== inputRef.current)) return;
    inputRef.current = null;
    clearTimeout(pulseRef.current);
    pulseRef.current = null;
    setPressed(false);
    animate();
  }, [animate]);

  const press = useCallback((source) => {
    if (inputRef.current !== null) return;
    inputRef.current = source;
    setPressed(true);
    animate();
  }, [animate]);

  // Assistive technologies may activate a button without pointer/key events.
  const pulse = useCallback(() => {
    if (inputRef.current !== null) return;
    press("pulse");
    pulseRef.current = setTimeout(() => release("pulse"), 450);
  }, [press, release]);

  useEffect(() => {
    const releasePointer = (event) => release(event.pointerId);
    const releaseAll = () => release();
    const onVisibilityChange = () => {
      if (!document.hidden) return;
      releaseAll();
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      rpmRef.current = IDLE_RPM;
      setRpm(IDLE_RPM);
    };
    // Window-level release also covers a pointer leaving the control.
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      cancelAnimationFrame(frameRef.current);
      clearTimeout(pulseRef.current);
      frameRef.current = null;
      pulseRef.current = null;
      inputRef.current = null;
    };
  }, [release]);

  return { rpm, pressed, press, release, pulse };
}
