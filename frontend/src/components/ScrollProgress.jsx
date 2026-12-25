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

export default function ScrollProgress({ mode, progressRef }) {
  if (mode === "developer") {
    return (
      <div className="floating-scroll floating-scroll--developer">
        <ScrollSpeedometer gaugeRef={progressRef} />
        <button type="button" className="speedometer-top" onClick={backToTop}
          title="Back to top" aria-label="Back to top">
          <UpArrow />
          <span>TOP</span>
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
