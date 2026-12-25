import RevDemo from "./RevDemo";

// Illustrative values only: no vehicle, cloud service or physical sensor is connected.
// Keep the rev experiment available for later, but do not mount it for now.
const SHOW_REV_DEMO = false;
export default function EngineeringLab() {
  return (
    <section id="lab" className="section engineering-lab">
      <p className="section-label">IoT / Connected systems</p>
      <h2>Engineering Lab</h2>
      <div className={`lab-grid${SHOW_REV_DEMO ? " lab-grid--with-rev" : ""}`}>
        <article className="lab-panel">
          <h3>Connected systems</h3>
          <p className="lab-note">IoT project architecture · Raspberry Pi Pico W</p>
          <div className="lab-flow">
            <span>BME280<br /><small>Temperature / humidity / pressure</small></span>
            <b aria-hidden="true">↓</b>
            <span>Pico W<br /><small>Sensor acquisition</small></span>
            <b aria-hidden="true">↓</b>
            <span>Local web server / Google Sheets<br /><small>Visualization and logging</small></span>
          </div>
          <p className="lab-note">Exploring embedded systems, sensor networks and automotive telemetry.</p>
          <div className="lab-protocols" aria-label="Topics of interest">
            {["GPIO", "I²C", "UART", "SPI", "CAN", "MQTT"].map((item) => <span key={item}>{item}</span>)}
          </div>
        </article>
        {SHOW_REV_DEMO && <RevDemo />}
      </div>
    </section>
  );
}

