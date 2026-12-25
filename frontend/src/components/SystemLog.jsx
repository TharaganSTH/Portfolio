// Developer presentation of the same career entries, with no invented timestamps.
export default function SystemLog({ experiences }) {
  return (
    <div className="system-log">
      <div className="system-log-bar">
        <span>career.log</span>
        <span>{experiences.length} roles · newest first</span>
      </div>
      <ol className="system-log-list">
        {[...experiences].reverse().map((exp) => (
          <li className="system-log-entry" key={exp.role}>
            <div className="system-log-date">
              <span className="log-node" aria-hidden="true" />
              <span>{exp.date}</span>
            </div>
            <article className="system-log-card">
              <header className="system-log-company">
                <h3>{exp.role}</h3>
                <p>{exp.company}</p>
              </header>
              <div className="system-log-columns" aria-hidden="true"><span>AREA</span><span>ACTIVITY</span></div>
              <ul className="system-log-lines">
                {exp.points.map((point, index) => (
                  <li key={point}>
                    <span className="log-channel">{exp.logChannels[index]}</span>
                    <p>{point}</p>
                  </li>
                ))}
              </ul>
              <div className="system-log-stack">
                <span>Stack</span>
                <div className="experience-tags">{exp.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
