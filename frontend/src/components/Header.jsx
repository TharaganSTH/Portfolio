import PortraitReveal from "./PortraitReveal";
import TelemetryTrace from "./TelemetryTrace";

function Header({ mode, ready, onSwitch }) {
  const developer = mode === "developer";
  return (
    <section id="header">
      <div id="intro">
        <p className="section-label">{developer ? "Engineering workspace" : "Portfolio"}</p>
        <h3>{developer ? "Software Engineering / IoT" : "Software Engineer"}</h3>
      </div>

      <div id="center">
        <div id="intro-text">
          <h1 className="intro-name">Tharagan<br />Sivanesathurai.</h1>

          <p hidden={developer}>
            A passionate and enthusiastic Software Engineer with hands-on
            experience in software development through multiple industry
            internships. Skilled in React.js, JavaScript, Python, Java, API
            integration, and database management. Experienced in building web
            applications, IoT solutions, and AI-powered systems. Eager to
            contribute to innovative projects and grow as a full-stack or
            backend developer.
          </p>


          {developer && (
            <div className="developer-intro">
              <p className="terminal-command"> &gt; whoami</p>
              <p>Software engineer exploring the intersection of full-stack systems,
                biomedical AI, connected devices and motorsport telemetry.</p>
              <p className="terminal-command"> &gt; focus --next</p>
              <p>Backend APIs, embedded systems, reliable data pipelines and IoT.</p>
            </div>
          )}
          <div className="hero-buttons">
            <a
                href="/Tharagan-Sivanesathurai-Resume.pdf"
                download="Tharagan_Resume.pdf"
                className="download-btn"
            >
                Download Resume
            </a>
            <a href="#projects" className="secondary-btn">View Projects</a>
          </div>


        </div>

        <PortraitReveal mode={mode} ready={ready} onSwitch={onSwitch} />
      </div>
      {developer && <TelemetryTrace />}
    </section>
  );
}

export default Header;

