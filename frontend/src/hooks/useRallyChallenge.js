import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  RALLY_BEST_KEY, RALLY_BOOT_MS, RALLY_IGNITION_STAGES,
  rallyResult, rallySchedule, validRallyBest,
} from "../data/rallyChallenge";

function loadBest() {
  try { return validRallyBest(window.localStorage.getItem(RALLY_BEST_KEY)); }
  catch { return null; }
}

const initialRound = { phase: "ignition", lights: 0, time: null, newBest: false };

export default function useRallyChallenge() {
  const [round, setRound] = useState(initialRound);
  const roundRef = useRef(initialRound);
  const [ignitionStage, setIgnitionStage] = useState(0);
  const [best, setBest] = useState(loadBest);
  const bestRef = useRef(best);
  const goTime = useRef(null);
  const timers = useRef(new Set());

  const changeRound = useCallback((next) => {
    // Synchronous ref prevents a double input from starting or recording twice.
    roundRef.current = next;
    setRound(next);
  }, []);

  const clearTimers = useCallback(() => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current.clear();
  }, []);

  const schedule = useCallback((action, delay) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      action();
    }, delay);
    timers.current.add(timer);
  }, []);

  useEffect(() => {
    const scale = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? .2 : 1;
    RALLY_IGNITION_STAGES.slice(1).forEach((stage, index) => {
      schedule(() => setIgnitionStage(index + 1), stage.at * scale);
    });
    schedule(() => changeRound({ ...initialRound, phase: "ready" }), RALLY_BOOT_MS * scale);
    return clearTimers;
  }, [changeRound, clearTimers, schedule]);

  useLayoutEffect(() => {
    if (round.phase === "go") {
      // Start timing only once React has committed the visible green signal.
      goTime.current = performance.now();
    }
  }, [round.phase]);

  useEffect(() => {
    function interrupt() {
      if (!["countdown", "go"].includes(roundRef.current.phase)) return;
      clearTimers();
      goTime.current = null;
      changeRound({ ...initialRound, phase: "interrupted" });
    }
    function visibility() {
      if (document.hidden) interrupt();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", interrupt);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", interrupt);
    };
  }, [changeRound, clearTimers]);

  function activate() {
    const phase = roundRef.current.phase;
    if (phase === "ignition") return;
    const result = rallyResult(phase, goTime.current, performance.now(), bestRef.current);
    if (result) {
      clearTimers();
      goTime.current = null;
      changeRound({ ...initialRound, ...result });
      if (result.newBest) {
        bestRef.current = result.best;
        setBest(result.best);
        try { window.localStorage.setItem(RALLY_BEST_KEY, String(result.best)); }
        catch { /* The result still works when browser storage is unavailable. */ }
      }
      return;
    }

    if (["ready", "result", "false-start", "interrupted"].includes(phase)) {
      clearTimers();
      goTime.current = null;
      const timing = rallySchedule();
      changeRound({ ...initialRound, phase: "countdown", lights: 1 });
      for (const light of timing.lights.slice(1)) {
        schedule(() => changeRound({ ...initialRound, phase: "countdown", lights: light.count }), light.at);
      }
      schedule(() => changeRound({ ...initialRound, phase: "go", lights: 5 }), timing.goAt);
    }
  }

  return { round, ignitionStage, best, activate };
}
