import ScrollSpeedometer from "./ScrollSpeedometer";

function backToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
}

function UpArrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// A stylized accelerator pedal with grip ribs and motion lines, not a second arrow.
function AcceleratorPedal() {
  return (
    <svg viewBox="0 0 32 30" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h7M2.5 17H9M5 22h5" strokeWidth="1.2" opacity=".65" />
        <g transform="rotate(12 19 13)">
          <path d="M18 23v3h6" strokeWidth="1.6" />
          <rect x="13" y="3" width="11" height="21" rx="2.5"
            fill="currentColor" fillOpacity=".12" strokeWidth="1.7" />
          <path d="M16 7.5h5M16 12h5M16 16.5h5M16 21h5" strokeWidth="1.4" />
        </g>
      </g>
    </svg>
  );
}

export default function ScrollProgress({ mode, progressRef, onRallyOpen }) {
  if (mode === "developer") {
    return (
      <div className="floating-scroll floating-scroll--developer">
        <ScrollSpeedometer gaugeRef={progressRef} onRallyOpen={onRallyOpen} />
        <button type="button" className="speedometer-top" onClick={backToTop}
          title="Back to top" aria-label="Back to top">
          <AcceleratorPedal />
        </button>
      </div>
    );
  }

  return (
    <div className="floating-scroll floating-scroll--professional">
      <button type="button" className="scroll-ring" ref={progressRef} onClick={backToTop}
        title="Back to top" aria-label="Page progress: 0 percent. Back to top.">
        <svg className="scroll-ring-track" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
          <circle className="scroll-ring-base" cx="30" cy="30" r="26" />
          <circle className="scroll-ring-fill" cx="30" cy="30" r="26" pathLength="100"
            transform="rotate(-90 30 30)" />
        </svg>
        <span className="scroll-ring-content" aria-hidden="true">
          <UpArrow />
          <span data-gauge-value="">0%</span>
        </span>
      </button>
    </div>
  );
}
