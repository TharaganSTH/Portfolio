import { useEffect, useRef, useState } from "react";
import { RALLY_LOGO_HOLD_MS } from "../data/rallyChallenge";

export default function RallyLogo({ src, onUnlock }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const origin = useRef(null);
  const suppressClick = useRef(false);

  function cancel() {
    window.clearTimeout(timer.current);
    timer.current = 0;
    origin.current = null;
    setHolding(false);
  }

  function begin() {
    window.clearTimeout(timer.current);
    suppressClick.current = false;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      suppressClick.current = true;
      setHolding(false);
      onUnlock?.();
    }, RALLY_LOGO_HOLD_MS);
  }

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <a
      className={`nav-logo rally-logo${holding ? " rally-logo--holding" : ""}`}
      href="#header"
      aria-label="Home. Hold Space to unlock a hidden feature."
      aria-keyshortcuts="Space"
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        origin.current = { x: event.clientX, y: event.clientY };
        begin();
      }}
      onPointerMove={(event) => {
        if (origin.current && Math.hypot(event.clientX - origin.current.x, event.clientY - origin.current.y) > 12) cancel();
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onBlur={cancel}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.repeat) suppressClick.current = false;
        if (event.code === "Space") {
          event.preventDefault();
          if (!event.repeat) begin();
        }
      }}
      onKeyUp={(event) => {
        if (event.code === "Space") {
          event.preventDefault();
          cancel();
        }
      }}
      onClick={(event) => {
        if (suppressClick.current) {
          event.preventDefault();
          suppressClick.current = false;
        }
      }}
    >
      <img src={src} alt="S.T.H" width="256" height="171" decoding="async" draggable={false} />
    </a>
  );
}
