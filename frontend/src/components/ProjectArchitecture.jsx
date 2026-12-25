// Developer-only technical report. The shared project data remains in Projects.jsx.
export default function ProjectArchitecture({ architecture, technicalNote }) {
  return (
    <div className="architecture-report">
      <h5>System architecture</h5>
      <p className="architecture-type">{architecture.type}</p>
      <ol className="architecture-flow" aria-label="Conceptual data flow">
        {architecture.stages.map((stage, index) => (
          <li key={stage.title} className="architecture-stage">
            <span className="architecture-stage-label">{stage.role}</span>
            <strong>{stage.title}</strong>
            <p>{stage.description}</p>
            {stage.outputs && (
              <ul className="architecture-branches" aria-label="Outputs">
                {stage.outputs.map((output) => <li key={output}>{output}</li>)}
              </ul>
            )}
            {index < architecture.stages.length - 1 && <span className="architecture-connector" aria-hidden="true">→</span>}
          </li>
        ))}
      </ol>
      <details className="architecture-details">
        <summary>Implementation notes &amp; verification</summary>
        <dl className="architecture-facts">
          <div><dt>Input / interface</dt><dd>{architecture.input}</dd></div>
          <div><dt>Processing logic</dt><dd>{architecture.processing}</dd></div>
          <div><dt>Output</dt><dd>{architecture.output}</dd></div>
          <div><dt>Design focus</dt><dd>{technicalNote}</dd></div>
        </dl>
        <div className="architecture-verification">
          <h6>Engineering checks to verify</h6>
          <ul>{architecture.checks.map((check) => <li key={check}>{check}</li>)}</ul>
        </div>
      </details>
    </div>
  );
}
