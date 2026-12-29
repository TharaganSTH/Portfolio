import { useEffect, useState } from "react";
import formalSmall from "../assets/optimized/portrait-professional-480.webp";
import formalLarge from "../assets/optimized/portrait-professional-960.webp";
import developerSmall from "../assets/optimized/portrait-developer-480.webp";
import developerLarge from "../assets/optimized/portrait-developer-960.webp";
import PortraitHUD from "./PortraitHUD";
import usePortraitHold, { BLEED_START } from "../hooks/usePortraitHold";

// Match the fixed portrait widths in App.css and developer-mode.css.
const portraitSizes = "(max-width: 900px) 260px, 320px";
const formalSources = `${formalSmall} 480w, ${formalLarge} 960w`;
const developerSources = `${developerSmall} 480w, ${developerLarge} 960w`;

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
  const [previewRequested, setPreviewRequested] = useState(false);
  const [developerReady, setDeveloperReady] = useState(false);

  // Developer imagery is needed for the original idle glitch, not the first
  // professional paint. Fetch it in idle time after the loader, or immediately
  // when a visitor starts holding the portrait.
  useEffect(() => {
    if (!ready || developer || previewRequested) return;
    const request = () => setPreviewRequested(true);
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(request, { timeout: 1200 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(request, 500);
    return () => window.clearTimeout(handle);
  }, [ready, developer, previewRequested]);

  const showDeveloper = developer || previewRequested;
  const { portrait, progress, holding, hint, start, move, end, cancel } =
    usePortraitHold({ enabled: ready && !developer, onComplete: () => onSwitch(target) });
  const bleed = developerReady ? Math.max(0, (progress - BLEED_START) / (1 - BLEED_START)) : 0;
  const classes = ["portrait-trigger", holding && "is-holding",
    (holding && developerReady && progress >= BLEED_START) && "is-corrupting",
    (!developer && hint) && "idle-glitch",
    (!developer && developerReady && hint === 2) && "idle-preview"].filter(Boolean).join(" ");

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
        data-developer-ready={developerReady}
        title={developer ? "Click or tap to return to Professional Mode" : undefined}
        disabled={!ready}
        style={{ "--hold": progress, "--bleed": bleed }}
        onPointerDown={(event) => {
          if (!developer && ready && event.isPrimary && event.button === 0) setPreviewRequested(true);
          start(event);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onContextMenu={(event) => event.preventDefault()}
        onBlur={cancel}
        onClick={(event) => {
          // Native keyboard/assistive activation, or a normal click to exit.
          if (developer || event.detail === 0) {
            if (!developer) setPreviewRequested(true);
            onSwitch(target);
          }
        }}
      >
        <span className="portrait-layers" aria-hidden="true">
          <img className="portrait-formal hero-img"
            src={formalSmall} srcSet={formalSources} sizes={portraitSizes}
            fetchPriority="high" alt="" draggable="false" decoding="async" />
          {showDeveloper && (
            <>
              <span className="portrait-developer">
                <img src={developerSmall} srcSet={developerSources} sizes={portraitSizes}
                  fetchPriority={developer ? "auto" : "low"} onLoad={() => setDeveloperReady(true)}
                  alt="" draggable="false" decoding="async" />
              </span>
              {!developer && developerReady && (
                <>
                  <img className="portrait-bleed" src={developerSmall} srcSet={developerSources}
                    sizes={portraitSizes} alt="" draggable="false" />
                  <span className="portrait-slice slice-a"><img src={developerSmall}
                    srcSet={developerSources} sizes={portraitSizes} alt="" draggable="false" /></span>
                  <span className="portrait-slice slice-b"><img src={developerSmall}
                    srcSet={developerSources} sizes={portraitSizes} alt="" draggable="false" /></span>
                </>
              )}
            </>
          )}
          <span className="portrait-scan" />
        </span>
        {developer && (
          <span className="portrait-return-action" id="portrait-hint">
            <span className="portrait-return-icon" aria-hidden="true">↵</span>
            <span>Return to Professional</span>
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

