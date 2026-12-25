import { useRef, useState } from "react";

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

export default function ScrollSpeedometer({ gaugeRef }) {
  const presses = useRef({ count: 0, time: 0 });
  const [revealed, setRevealed] = useState(false);

  function activate() {
    if (revealed) {
      setRevealed(false);
      return;
    }
    const now = performance.now();
    const count = now - presses.current.time <= 2200 ? presses.current.count + 1 : 1;
    presses.current = { count, time: now };
    if (count >= 3) {
      presses.current = { count: 0, time: 0 };
      setRevealed(true);
    }
  }

  return (
    <div className="speedometer">
      <button
        type="button"
        className="speedometer-dial"
        ref={gaugeRef}
        title="Page progress"
        aria-label="Page progress: 0 percent. Activate three times for a hidden detail."
        aria-expanded={revealed}
        aria-controls={revealed ? "rally-easter-egg" : undefined}
        onClick={activate}
        onKeyDown={(event) => { if (event.key === "Escape") setRevealed(false); }}
      >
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
      </button>
      {revealed && (
        <div id="rally-easter-egg" className="rally-easter-egg" role="region" aria-label="Hidden rally message">
          <button type="button" className="rally-egg-close" aria-label="Close rally message" onClick={() => setRevealed(false)}>×</button>
          <p className="rally-egg-status" role="status">▰ STAGE UNLOCKED</p>
          <strong>Rally mode // STH</strong>
          <p>One stage at a time. Keep learning, keep pushing.</p>
          <span>PACE NOTE: CLEAN LINE · FULL FOCUS</span>
        </div>
      )}
    </div>
  );
}
