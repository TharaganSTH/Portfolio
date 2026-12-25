// Decorative traces only. These are independent of the lab's simulated values.
const blueTrace = "M0 44 L48 44 L68 35 L86 44 L120 44 L136 20 L150 76 L166 32 L184 44 L230 44 L256 56 L278 44 L327 44 L347 25 L359 68 L374 38 L388 44 L442 44 L472 53 L494 44 L552 44 L570 12 L584 80 L602 25 L619 44 L664 44 L688 35 L711 44 L800 44";
const greenTrace = "M0 66 L62 66 L82 57 L106 66 L167 66 L186 48 L208 78 L227 66 L292 66 L317 55 L345 66 L398 66 L419 43 L435 82 L452 66 L526 66 L549 58 L572 66 L625 66 L645 49 L668 72 L691 66 L800 66";

export default function TelemetryTrace() {
  return (
    <div className="hero-telemetry" aria-hidden="true">
      <svg viewBox="0 0 800 90" preserveAspectRatio="none" focusable="false">
        <g className="trace-blue">
          <path d={blueTrace} />
          <path d={blueTrace} transform="translate(800 0)" />
        </g>
        <g className="trace-green">
          <path d={greenTrace} />
          <path d={greenTrace} transform="translate(800 0)" />
        </g>
      </svg>
    </div>
  );
}
