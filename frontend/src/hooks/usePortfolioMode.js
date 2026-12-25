import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export const TRANSITION_MS = 1850;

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
    setTransition({ target, stage: "boot", reduced });

    // The page is swapped only after the overlay has covered it.
    const schedule = (fn, delay) => timers.current.push(window.setTimeout(fn, delay));
    schedule(() => setMode(target), reduced ? 160 : 620);
    schedule(() => setTransition({ target, stage: "identity", reduced }), reduced ? 220 : 1050);
    schedule(() => {
      setTransition(null);
      locked.current = false;
      timers.current = [];
    }, reduced ? 650 : TRANSITION_MS);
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
