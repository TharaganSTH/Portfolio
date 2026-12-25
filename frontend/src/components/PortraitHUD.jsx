import { useEffect, useRef } from "react";

// Live UI measurements only: no camera, facial recognition or biometric scanning.
export default function PortraitHUD({ portrait }) {
  const hud = useRef(null);
  const readout = useRef(null);
  const frameSize = useRef(null);
  const status = useRef(null);

  useEffect(() => {
    const frame = portrait.current?.querySelector(".portrait-trigger");
    if (!frame || !hud.current) return;
    const layer = hud.current;

    function measure() {
      const rect = frame.getBoundingClientRect();
      if (frameSize.current) frameSize.current.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)}`;
    }
    function setStatus(label) {
      if (status.current) status.current.textContent = label;
    }
    function track(event) {
      const rect = frame.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      layer.style.setProperty("--hud-x", `${x * 100}%`);
      layer.style.setProperty("--hud-y", `${y * 100}%`);
      layer.dataset.tracking = "true";
      if (readout.current) readout.current.textContent = `X ${Math.round(x * 100)} · Y ${Math.round(y * 100)}`;
      setStatus("POINTER TRACK");
    }
    function reset() {
      layer.dataset.tracking = "false";
      if (readout.current) readout.current.textContent = "X — · Y —";
      setStatus(frame.matches(":focus-visible") ? "KEYBOARD" : "READY");
    }
    function focus() { if (frame.matches(":focus-visible")) setStatus("KEYBOARD"); }
    const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    observer?.observe(frame);
    window.addEventListener("resize", measure);
    frame.addEventListener("pointermove", track);
    frame.addEventListener("pointerleave", reset);
    frame.addEventListener("pointercancel", reset);
    frame.addEventListener("focus", focus);
    frame.addEventListener("blur", reset);
    measure();

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      frame.removeEventListener("pointermove", track);
      frame.removeEventListener("pointerleave", reset);
      frame.removeEventListener("pointercancel", reset);
      frame.removeEventListener("focus", focus);
      frame.removeEventListener("blur", reset);
    };
  }, [portrait]);

  return (
    <div className="portrait-hud" ref={hud} aria-hidden="true">
      <div className="hud-top">
        <span>PROFILE FRAME</span>
        <span className="hud-status" ref={status}>READY</span>
      </div>
      <div className="hud-rail hud-rail--left" />
      <div className="hud-rail hud-rail--right" />
      <div className="hud-reticle" />
      <div className="hud-scan" />
      <div className="hud-bottom">
        <span>FRAME <b ref={frameSize}>—</b></span>
        <span ref={readout}>X — · Y —</span>
      </div>
    </div>
  );
}
