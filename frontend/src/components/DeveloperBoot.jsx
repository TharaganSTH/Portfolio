import { DEVELOPER_BOOT_STAGES } from "../data/modeTransition";

// Presentation-only boot sequence; not an authentication or decryption operation.
export default function DeveloperBoot({ transition }) {
  const { stage, reduced, duration } = transition;
  const activeIndex = Math.max(0, DEVELOPER_BOOT_STAGES.findIndex((step) => step.id === stage));
  const active = DEVELOPER_BOOT_STAGES[activeIndex];
  const identity = activeIndex >= 2;

  return (
    <div
      className={`mode-veil developer-boot${reduced ? " reduced" : ""}`}
      style={{ "--boot-duration": `${duration}ms`, "--boot-progress": active.progress + "%" }}
      data-stage={stage}
    >
      <div className="boot-field" aria-hidden="true" />
      <div className="veil-distortion boot-distortion" aria-hidden="true" />
      <div className="boot-iris" aria-hidden="true" />
      <div className="boot-console" aria-hidden="true">
        <header className="boot-header"><span>STH / DEVELOPMENT WORKSPACE</span><span>{activeIndex === 3 ? "ONLINE" : "INITIALIZING"}</span></header>
        <div className="boot-main">
          <div className="boot-eyebrow"><span className="boot-pulse" /> {identity ? active.label : active.detail}</div>
          {identity ? (
            <div className="boot-identity">
              <span>Tharagan</span>
              <span>Sivanesathurai.</span>
            </div>
          ) : (
            <div key={stage} className="boot-phrase">
              {stage === "boot" ? <>Decrypting<br />identity.</> : <>Initializing<br />developer mode.</>}
            </div>
          )}
          <p className="boot-caption">{identity ? "Software Engineer / IoT" : "Switching portfolio interface"}</p>
        </div>
        <div className="boot-progress">
          <div className="boot-progress-track"><span /></div>
          <strong>{active.progress}%</strong>
        </div>
        <ol className="boot-checklist">
          {DEVELOPER_BOOT_STAGES.map((step, index) => (
            <li key={step.id} data-state={index < activeIndex || activeIndex === 3 ? "done" : index === activeIndex ? "active" : "pending"}>
              <span className="boot-check">{index < activeIndex || activeIndex === 3 ? "✓" : index === activeIndex ? "›" : "·"}</span>
              <span>{step.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <span className="boot-sr-status" role="status" aria-live="polite">
        {identity ? `Tharagan Sivanesathurai. ${active.label}.` : active.label}
      </span>
    </div>
  );
}
