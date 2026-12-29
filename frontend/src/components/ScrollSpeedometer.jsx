import { useRef } from "react";
import { rallyTap } from "../data/rallyChallenge";

const center = { x: 52, y: 43 };
const radius = 32;

function point(angle, distance) {
  const radians = angle * Math.PI / 180;
  return {
    x: center.x + Math.sin(radians) * distance,
    y: center.y - Math.cos(radians) * distance,
  };
}

const start = point(-125, radius);
const end = point(125, radius);
const arc = `M ${start.x} ${start.y} A ${radius} ${radius} 0 1 1 ${end.x} ${end.y}`;
const ticks = Array.from({ length: 21 }, (_, index) => {
  const angle = -125 + index * 12.5;
  return { outer: point(angle, 38), inner: point(angle, index % 5 === 0 ? 33 : 35) };
});

export default function ScrollSpeedometer({ gaugeRef, onRallyOpen }) {
  const presses = useRef({ count: 0, startedAt: 0 });

  function activate() {
    const next = rallyTap(presses.current, performance.now());
    presses.current = next;
    if (next.unlocked) onRallyOpen?.();
  }

  return (
    <div className="speedometer" ref={gaugeRef}>
      <div className="speedometer-face" aria-hidden="true">
        <svg viewBox="0 -7 104 76" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="speedometer-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#4c8ff2" />
              <stop offset=".65" stopColor="#66d8ff" />
              <stop offset="1" stopColor="var(--signal-green)" />
            </linearGradient>
          </defs>
          <path className="speedometer-track" d={arc} />
          <path className="speedometer-arc" d={arc} pathLength="100" />
          {ticks.map(({ outer, inner }, index) => (
            <line key={index} className={index % 5 === 0 ? "major-tick" : "minor-tick"}
              x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} />
          ))}
          <text x="12" y="63" className="speedometer-scale">0</text>
          <text x="52" y="-1" textAnchor="middle" className="speedometer-scale">50</text>
          <text x="92" y="63" textAnchor="end" className="speedometer-scale">100</text>
          <g className="speedometer-needle">
            <path d="M 50.5 44 L 52 13 L 53.5 44 Z" />
          </g>
          <circle cx="52" cy="43" r="3.4" className="speedometer-hub" />
          <text x="52" y="60" textAnchor="middle" className="speedometer-value" data-gauge-value="">0%</text>
          <text x="52" y="67" textAnchor="middle" className="speedometer-caption">PAGE</text>
        </svg>
      </div>
      {/* Decorative scale is separate from the accessible, full-size action.
          Screen readers announce the current percentage, not each tick mark. */}
      <button
        type="button"
        className="speedometer-dial"
        data-gauge-action=""
        title="Page progress"
        aria-label="0% page progress. Activate three times for a hidden detail."
        aria-haspopup="dialog"
        onClick={activate}
        onKeyDown={(event) => { if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault(); }}
      />
    </div>
  );
}
