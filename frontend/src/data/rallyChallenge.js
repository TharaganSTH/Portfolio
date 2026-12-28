// Local, fictional rally sequence; no vehicle or sensor is connected.
export const RALLY_LOGO_HOLD_MS = 1200;
export const RALLY_TAP_WINDOW_MS = 2200;
export const RALLY_BEST_KEY = "sth-rally-reaction-best-v1";
export const RALLY_LIGHT_COUNT = 5;
export const RALLY_LIGHT_INTERVAL_MS = 340;
export const RALLY_GO_MIN_MS = 650;
export const RALLY_GO_MAX_MS = 1800;

export const RALLY_IGNITION_STAGES = [
  { at: 0, label: "ECU INITIALIZING", channel: "ECU" },
  { at: 340, label: "SENSOR NETWORK ONLINE", channel: "BUS" },
  { at: 720, label: "TURBO SYSTEM READY", channel: "BOOST" },
  { at: 1130, label: "IGNITION ENABLED", channel: "IGN" },
  { at: 1540, label: "RALLY SYSTEM ACTIVE", channel: "STH" },
];
export const RALLY_BOOT_MS = 1950;

export function rallyTap(previous, now) {
  const count = previous.count > 0 && now - previous.startedAt <= RALLY_TAP_WINDOW_MS
    ? previous.count + 1 : 1;
  if (count >= 3) return { count: 0, startedAt: 0, unlocked: true };
  return { count, startedAt: count === 1 ? now : previous.startedAt, unlocked: false };
}

export function rallySchedule(random = Math.random()) {
  const lights = Array.from({ length: RALLY_LIGHT_COUNT }, (_, index) => ({
    count: index + 1,
    at: index * RALLY_LIGHT_INTERVAL_MS,
  }));
  const wait = RALLY_GO_MIN_MS + Math.min(1, Math.max(0, random))
    * (RALLY_GO_MAX_MS - RALLY_GO_MIN_MS);
  return { lights, goAt: lights.at(-1).at + Math.round(wait) };
}

export function validRallyBest(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 && Number.isInteger(parsed) ? parsed : null;
}

export function rallyResult(phase, greenAt, now, best) {
  // A timer firing does not count as GO until the green UI has committed.
  if (phase === "countdown" || (phase === "go" && (greenAt === null || now < greenAt))) {
    return { phase: "false-start", time: null, best, newBest: false };
  }
  if (phase !== "go") return null;
  const time = Math.max(1, Math.round(now - greenAt));
  const newBest = best === null || time < best;
  return { phase: "result", time, best: newBest ? time : best, newBest };
}
