import DeveloperBoot from "./DeveloperBoot";

export default function ModeTransition({ transition }) {
  if (!transition) return null;
  if (transition.target === "developer") return <DeveloperBoot transition={transition} />;
  const { target, stage, reduced } = transition;
  const identity = stage === "identity";
  return (
    <div className={`mode-veil ${reduced ? "reduced" : ""}`} role="status" aria-live="polite">
      <div className="veil-distortion" aria-hidden="true" />
      <div className="veil-console">
        <div className="veil-message">
          {identity ? "Tharagan Sivanesathurai" : target === "developer" ? "Decrypting identity" : "Restoring professional profile"}
        </div>
        <div className="veil-caption">
          {identity ? (target === "developer" ? "Engineering workspace ready" : "Professional workspace ready") : "Loading profile configuration…"}
        </div>
        <div className="veil-track" aria-hidden="true"><span /></div>
        <div className="veil-ticks" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>
      </div>
    </div>
  );
}

