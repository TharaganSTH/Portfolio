import { useEffect, useLayoutEffect, useRef } from "react";
import developerLogo from "../assets/optimized/logo-developer.webp";
import { RALLY_IGNITION_STAGES, RALLY_LIGHT_COUNT } from "../data/rallyChallenge";
import useRallyChallenge from "../hooks/useRallyChallenge";

const messages = {
  ready: { title: "Ready for the stage?", detail: "Wait for all five lights to turn green, then launch.", action: "Start stage" },
  countdown: { title: "Hold your position", detail: "Wait for the green signal.", action: "Wait for green" },
  go: { title: "GO!", detail: "Launch now.", action: "Launch" },
  result: { title: "Stage complete", detail: "Run again to improve your reaction time.", action: "Try again" },
  "false-start": { title: "False start", detail: "You launched before the green signal.", action: "Retry stage" },
  interrupted: { title: "Stage interrupted", detail: "The window lost focus. Start a fresh attempt.", action: "Retry stage" },
};

function TimeReadout({ label, value, highlight = false }) {
  return (
    <div className={`rally-readout${highlight ? " rally-readout--record" : ""}`}>
      <span>{label}</span>
      <strong>{value ?? "—"} <small>ms</small></strong>
    </div>
  );
}

function Ignition({ stage }) {
  const progress = Math.round((stage + 1) / RALLY_IGNITION_STAGES.length * 100);
  return (
    <div className="rally-ignition">
      <div className="rally-ignition-core" aria-hidden="true">
        <span className="rally-ignition-ring" />
        <img src={developerLogo} alt="" />
      </div>
      <h3 role="status">{RALLY_IGNITION_STAGES[stage].label}</h3>
      <ol className="rally-boot-log" aria-label="Ignition sequence">
        {RALLY_IGNITION_STAGES.map((entry, index) => (
          <li key={entry.channel} className={index < stage ? "rally-log-done" : index === stage ? "rally-log-active" : ""}>
            <span>{entry.channel}</span>
            <span>{entry.label}</span>
            <span>{index < stage ? "OK" : index === stage ? "…" : "—"}</span>
          </li>
        ))}
      </ol>
      <div className="rally-ignition-progress" role="progressbar" aria-label="Ignition progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export default function RallyChallenge({ onClose }) {
  const dialogRef = useRef(null);
  const actionRef = useRef(null);
  const { round, ignitionStage, best, activate } = useRallyChallenge();
  const { phase, lights, time, newBest } = round;
  const message = messages[phase];
  const green = phase === "go" || phase === "result";

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    if (phase === "ready") actionRef.current?.focus({ preventScroll: true });
  }, [phase]);

  return (
    <dialog
      ref={dialogRef}
      id="rally-challenge"
      className="rally-dialog"
      data-rally-phase={phase}
      aria-labelledby="rally-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.repeat && event.key === "Enter") {
          event.preventDefault();
          return;
        }
        if (event.code !== "Space" || (event.target.closest("button") && event.target !== actionRef.current)) return;
        event.preventDefault();
        if (!event.repeat) activate();
      }}
    >
      <div className="rally-console">
        <header className="rally-console-header">
          <div>
            <span className="rally-system-name"><span aria-hidden="true" /> STH / RALLY SYSTEM</span>
            <h2 id="rally-title">{phase === "ignition" ? "Ignition sequence" : "Rally start"}</h2>
          </div>
          <button type="button" className="rally-exit" onClick={onClose} aria-label="Exit rally challenge">
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {phase === "ignition" ? <Ignition stage={ignitionStage} /> : (
          <div className="rally-stage">
            <div className="rally-light-bank" aria-hidden="true">
              {Array.from({ length: RALLY_LIGHT_COUNT }, (_, index) => {
                const state = green ? "green" : phase === "countdown" && index < lights ? "red" : "off";
                return <span className={`rally-start-light rally-start-light--${state}`} key={index}><i /></span>;
              })}
            </div>
            <div className="rally-stage-status" role="status" aria-live="polite" aria-atomic="true">
              <h3>{message.title}</h3>
              <p>{message.detail}</p>
              {phase === "result" && <span className="rally-sr-only">Reaction time: {time} milliseconds.</span>}
              {newBest && <p className="rally-new-record">NEW PERSONAL BEST</p>}
            </div>
            <div className="rally-readouts">
              <TimeReadout label="Reaction time" value={time} />
              <TimeReadout label="Personal best" value={best} highlight={newBest} />
            </div>
            <button
              ref={actionRef}
              className="rally-launch"
              type="button"
              onPointerDown={(event) => {
                if (event.button === 0 && event.isPrimary) activate();
              }}
              onClick={(event) => {
                // Pointer input has already been measured at press; keyboard and
                // assistive clicks use the same action without double-counting.
                if (event.detail === 0) activate();
              }}
            >
              <span>{message.action}</span>
              <svg viewBox="0 0 32 30" aria-hidden="true" focusable="false">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h7M2.5 17H9M5 22h5" strokeWidth="1.2" />
                  <g transform="rotate(12 19 13)">
                    <rect x="13" y="3" width="11" height="21" rx="2.5" strokeWidth="1.7" fill="currentColor" fillOpacity=".13" />
                    <path d="M16 7.5h5M16 12h5M16 16.5h5M16 21h5M18 24v3h6" strokeWidth="1.4" />
                  </g>
                </g>
              </svg>
            </button>
            <p className="rally-control-hint">Click / tap accelerator or press Space</p>
          </div>
        )}

        <footer className="rally-console-footer">
          <span>One stage at a time. Keep learning, keep pushing.</span>
          <span>ESC / EXIT</span>
        </footer>
      </div>
    </dialog>
  );
}
