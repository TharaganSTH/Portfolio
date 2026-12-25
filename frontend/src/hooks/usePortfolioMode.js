import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { transitionTiming } from "../data/modeTransition";

export { PROFESSIONAL_TRANSITION_MS as TRANSITION_MS } from "../data/modeTransition";

// Keep the whole portfolio on one page. Only its presentation changes.
export default function usePortfolioMode() {
  const [mode, setMode] = useState("professional");
  const [transition, setTransition] = useState(null);
  const locked = useRef(false);
  const timers = useRef([]);

  const switchMode = useCallback((target) => {
    if (locked.current || target === mode) return;
    locked.current = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timing = transitionTiming(target, reduced);
    const showStage = (stage) => setTransition({ target, stage, reduced, duration: timing.duration });
    showStage("boot");

    // The page is swapped only after the overlay has covered it.
    const schedule = (fn, delay) => timers.current.push(window.setTimeout(fn, delay));
    schedule(() => setMode(target), timing.swapAt);
    timing.stages.slice(1).forEach(({ id, at }) => schedule(() => showStage(id), at));
    schedule(() => {
      setTransition(null);
      locked.current = false;
      timers.current = [];
    }, timing.duration);
  }, [mode]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) {
      favicon.type = "image/x-icon";
      favicon.href = import.meta.env.BASE_URL + (mode === "developer" ? "faviconDM.ico" : "faviconPM.ico");
    }
    return () => { delete root.dataset.mode; };
  }, [mode]);

  useEffect(() => () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    locked.current = false;
  }, []);

  return { mode, transition, switchMode };
}

