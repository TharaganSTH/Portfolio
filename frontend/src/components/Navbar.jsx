import professionalLogo from "../assets/STH_SE_turbo_final_light.png";
import developerLogo from "../assets/STH_SE_turbo_final.png";

const links = [
  { id: "header", label: "Home", dev: "/home" },
  { id: "profile", label: "Profile", dev: "/profile" },
  { id: "skills", label: "Skills", dev: "/stack" },
  { id: "projects", label: "Projects", dev: "/projects" },
  { id: "experience", label: "Experience", dev: "/logs" },
  { id: "education", label: "Education", dev: "/education" },
  { id: "lab", label: "Lab", dev: "/lab", developerOnly: true },
  { id: "contact", label: "Contact", dev: "/contact" },
];

export default function Navbar({ activeSection, mode, onSwitch }) {
  const developer = mode === "developer";
  return (
    <nav id="navbar" aria-label="Portfolio navigation">
      <div className="nav-brand">
        <a className="nav-logo" href="#header" aria-label="Home">
          <img src={developer ? developerLogo : professionalLogo} alt="S.T.H" />
        </a>
        {developer && <button className="mode-return" type="button" onClick={() => onSwitch("professional")}>← Professional mode</button>}
      </div>

      <ul>
        {links.filter((link) => developer || !link.developerOnly).map((link) => (
          <li key={link.id} className={`nav-link ${activeSection === link.id ? "active" : ""}`}>
            <a href={`#${link.id}`} aria-current={activeSection === link.id ? "location" : undefined}>
              {developer ? link.dev : link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
