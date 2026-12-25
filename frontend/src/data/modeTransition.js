// The timer milestones and visible developer boot labels share one definition.
export const PROFESSIONAL_TRANSITION_MS = 1850;
export const DEVELOPER_TRANSITION_MS = 2850;
export const DEVELOPER_BOOT_STAGES = [
  { id: "boot", time: 0, reducedTime: 0, progress: 12, label: "Decrypting identity", detail: "Resolve developer profile" },
  { id: "mount", time: 500, reducedTime: 90, progress: 44, label: "Mounting workspace", detail: "Load engineering presentation" },
  { id: "identity", time: 1160, reducedTime: 220, progress: 78, label: "Identity resolved", detail: "Render developer identity" },
  { id: "online", time: 2150, reducedTime: 390, progress: 100, label: "Workspace online", detail: "Prepare workspace" },
];

export function transitionTiming(target, reduced) {
  if (target === "developer") {
    return {
      duration: reduced ? 650 : DEVELOPER_TRANSITION_MS,
      swapAt: reduced ? 160 : 740,
      stages: DEVELOPER_BOOT_STAGES.map(({ id, time, reducedTime }) => ({ id, at: reduced ? reducedTime : time })),
    };
  }
  return {
    duration: reduced ? 650 : PROFESSIONAL_TRANSITION_MS,
    swapAt: reduced ? 160 : 620,
    stages: [{ id: "boot", at: 0 }, { id: "identity", at: reduced ? 220 : 1050 }],
  };
}
