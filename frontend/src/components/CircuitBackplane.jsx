import { useEffect, useRef, useState } from "react";

// CSS-drawn PCB edge routes, pads, chip packages and travelling signals.
// A single decorative layer is shared across the developer workspace.
const routes = [
  { x: 7, y: 24, w: 29, h: 80, delay: "-1s" },
  { x: 18, y: 110, w: 34, h: 95, delay: "-4s" },
  { x: 6, y: 220, w: 44, h: 54, delay: "-7s" },
  { x: 26, y: 294, w: 24, h: 100, delay: "-2s" },
  { x: 9, y: 416, w: 30, h: 67, delay: "-5s" },
];

function CircuitModule() {
  return (
    <div className="pcb-module">
      {routes.map((route) => (
        <span
          className="pcb-route"
          key={route.y}
          style={{ "--route-x": route.x + "px", "--route-y": route.y + "px", "--route-w": route.w + "px", "--route-h": route.h + "px", "--route-delay": route.delay }}
        >
          <i className="pcb-signal" />
        </span>
      ))}
      <span className="pcb-chip pcb-chip-a" />
      <span className="pcb-chip pcb-chip-b" />
      <span className="pcb-pads" />
    </div>
  );
}

export default function CircuitBackplane() {
  const backplane = useRef(null);
  const [moduleCount, setModuleCount] = useState(0);

  useEffect(() => {
    const main = backplane.current?.parentElement;
    if (!main) return;
    const measure = () => {
      // Narrow screens use the static edge treatment instead of a full PCB.
      setModuleCount(window.innerWidth <= 900 ? 0 : Math.ceil((main.getBoundingClientRect().height + 200) / 520));
    };
    const frame = requestAnimationFrame(measure);
    const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    observer?.observe(main);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className="circuit-backplane" ref={backplane} aria-hidden="true">
      {["left", "right"].map((side) => (
        <div className={`pcb-rail pcb-rail--${side}`} key={side}>
          {Array.from({ length: moduleCount }, (_, index) => <CircuitModule key={index} />)}
        </div>
      ))}
    </div>
  );
}
