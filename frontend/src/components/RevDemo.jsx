import useRevDemo from "../hooks/useRevDemo";

const activationKeys = [" ", "Enter"];

export default function RevDemo() {
  const { rpm, pressed, press, release, pulse } = useRevDemo();

  return (
    <aside className="lab-panel rev-demo" aria-labelledby="rev-demo-title">
      <h3 id="rev-demo-title">Rev demo</h3>
      <p className="rev-demo-note">Simulated engine response</p>
      <div className="rev-demo-controls">
        <div className="rev-readout">
          <span>Engine speed</span>
          <strong>{rpm.toLocaleString("en-US")}</strong>
          <small>RPM</small>
        </div>
        <button
          className="rev-pedal"
          type="button"
          aria-label="Accelerator"
          aria-describedby="rev-demo-hint"
          aria-pressed={pressed}
          title="Hold accelerator to rev"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            press(event.pointerId);
          }}
          onPointerUp={(event) => release(event.pointerId)}
          onPointerCancel={(event) => release(event.pointerId)}
          onLostPointerCapture={(event) => release(event.pointerId)}
          onKeyDown={(event) => {
            if (!activationKeys.includes(event.key)) return;
            event.preventDefault();
            if (!event.repeat) press(event.key);
          }}
          onKeyUp={(event) => {
            if (!activationKeys.includes(event.key)) return;
            event.preventDefault();
            release(event.key);
          }}
          onBlur={() => release()}
          onClick={(event) => { if (event.detail === 0) pulse(); }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <span className="rev-pedal-grip" aria-hidden="true" />
        </button>
      </div>
      <p id="rev-demo-hint">Hold pedal to rev · release to idle</p>
    </aside>
  );
}
