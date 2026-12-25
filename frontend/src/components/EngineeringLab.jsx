import { useState } from "react";

// Illustrative values only: no vehicle, cloud service or physical sensor is connected.
const samples = [0.12, 0.18, 0.14, 0.28, 0.31, 0.26, 0.42, 0.38, 0.55, 0.47, 0.65, 0.58, 0.72, 0.7, 0.84, 0.78];

export default function EngineeringLab() {
  const [throttle, setThrottle] = useState(42);
  const rpm = Math.round(850 + throttle * 52);
  const boost = (throttle / 100 * 1.2).toFixed(2);
  return (
    <section id="lab" className="section engineering-lab">
      <p className="section-label">Signal processing / telemetry</p>
      <h2>Engineering Lab</h2>
      <div className="lab-grid">
        <article className="lab-panel">
          <h3>Telemetry simulator</h3>
          <p className="lab-note">Illustrative data · not connected to a vehicle or sensor</p>
          <div className="lab-readouts">
            <div><span>Engine speed</span><strong>{rpm.toLocaleString("en-US")} <small>RPM</small></strong></div>
            <div><span>Boost</span><strong>{boost} <small>bar</small></strong></div>
          </div>
          <div className="telemetry-chart" aria-hidden="true">
            {samples.map((sample, index) => (
              <i key={index} style={{ "--sample": Math.max(8, sample * throttle * 1.15) + "%" }} />
            ))}
            <span className="telemetry-sweep" />
          </div>
          <label htmlFor="lab-throttle">Simulated throttle <output>{throttle}%</output></label>
          <input id="lab-throttle" type="range" min="0" max="100" value={throttle}
            onChange={(event) => setThrottle(Number(event.target.value))} />
        </article>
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
      </div>
    </section>
  );
}
