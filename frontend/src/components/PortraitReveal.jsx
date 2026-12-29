import formalImage from "../assets/My pic.jpg";
import developerImage from "../assets/My pic.png";
import PortraitHUD from "./PortraitHUD";
import usePortraitHold, { BLEED_START } from "../hooks/usePortraitHold";

function holdMessage(progress) {
  if (progress < 0.2) return "Initializing...";
  if (progress < 0.4) return "Scanning profile...";
  if (progress < 0.65) return "Checking modules...";
  if (progress < 0.85) return "Synchronizing workspace...";
  return "Developer identity found";
}

export default function PortraitReveal({ mode, ready, onSwitch }) {
  const developer = mode === "developer";
  const target = developer ? "professional" : "developer";
  const { portrait, progress, holding, hint, start, move, end, cancel } =
    usePortraitHold({ enabled: ready && !developer, onComplete: () => onSwitch(target) });
  const bleed = Math.max(0, (progress - BLEED_START) / (1 - BLEED_START));
  const classes = ["portrait-trigger", holding && "is-holding",
    (holding && progress >= BLEED_START) && "is-corrupting",
    (!developer && hint) && "idle-glitch",
    (!developer && hint === 2) && "idle-preview"].filter(Boolean).join(" ");

  return (
    <div className="photo-wrap" ref={portrait}>
      {["tl", "tr", "bl", "br"].map((corner) => (
        <span key={corner} className={`bracket br-${corner}`} aria-hidden="true" />
      ))}
      <button
        type="button"
        className={classes}
        aria-label={developer ? "Return to Professional Mode" : "Hold portrait to reveal Developer Mode. Keyboard: press Enter or Space."}
        aria-describedby="portrait-hint"
        disabled={!ready}
        style={{ "--hold": progress, "--bleed": bleed }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onContextMenu={(event) => event.preventDefault()}
        onBlur={cancel}
        onClick={(event) => {
          // Native keyboard/assistive activation, or a normal click to exit.
          if (developer || event.detail === 0) onSwitch(target);
        }}
      >
        <span className="portrait-layers" aria-hidden="true">
          <img className="portrait-formal hero-img" src={formalImage} alt="" draggable="false" />
          <span className="portrait-developer">
            <img src={developerImage} alt="" draggable="false" />
          </span>
          <img className="portrait-bleed" src={developerImage} alt="" draggable="false" />
          <span className="portrait-slice slice-a"><img src={developerImage} alt="" draggable="false" /></span>
          <span className="portrait-slice slice-b"><img src={developerImage} alt="" draggable="false" /></span>
          <span className="portrait-scan" />
        </span>
        {developer && (
          <span className="portrait-return-action">
            <span className="portrait-return-icon" aria-hidden="true">↵</span>
            <span className="portrait-return-copy">
              <strong>Return to Professional Mode</strong>
              <span id="portrait-hint">Click or tap the portrait</span>
            </span>
          </span>
        )}
        <span className="hold-overlay" aria-hidden="true">
          <span className="hold-status">{holdMessage(progress)}</span>
          <span className="hold-track"><span className="hold-fill" /></span>
          <span className="hold-scale"><span>0</span><span>50</span><span>{Math.round(progress * 100)}%</span></span>
        </span>
      </button>
      {developer && <PortraitHUD portrait={portrait} />}
      {!developer && (
        <p id="portrait-hint" className="portrait-hint">Press &amp; hold to reveal</p>
      )}
    </div>
  );
}

