import developerLogo from "../assets/optimized/logo-developer.webp";

export default function DeveloperFooter({ onSwitch }) {
  return (
    <footer id="footer" className="developer-footer">
      <div className="developer-footer-inner">
        <div className="footer-workspace">
          <img src={developerLogo} alt="STH" width="54" height="54" />
          <div>
            <h2 tabIndex={-1}>Tharagan Sivanesathurai.</h2>
            <p>Software engineering · IoT · Motorsport</p>
          </div>
        </div>
        <div className="footer-connect">
          <h3>Get in touch</h3>
          <a href="mailto:tharagan05@gmail.com">Email <span aria-hidden="true">↗</span></a>
          <a href="https://linkedin.com/in/tharagan-sivanesathurai" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="https://github.com/TharaganSTH" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        </div>
        <div className="footer-navigation">
          <h3>Workspace</h3>
          <a href="#projects">Project reports <span aria-hidden="true">↗</span></a>
          <a href="#header">Return to home <span aria-hidden="true">↑</span></a>
          <button type="button" onClick={() => onSwitch("professional")}>Exit Developer Mode <span aria-hidden="true">↵</span></button>
        </div>
      </div>
      <div className="footer-statusbar">
        <p><span className="footer-status-light" aria-hidden="true" /> Developer profile active</p>
        <p>React / Vite · Client-side portfolio</p>
        <p>© 2025 Tharagan Sivanesathurai</p>
      </div>
    </footer>
  );
}
