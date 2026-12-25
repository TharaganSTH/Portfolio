const projects = [
  {
    title: "Disease NER & Synonym Generalization",
    subtitle: "Final Year Research Project",
    problem: "Biomedical models struggle with unseen disease synonyms.",
    solution: "Integrated BioBERT and contrastive learning into a unified model for disease NER and synonym generalization, deployed as a low-latency browser extension using the BC5CDR and NCBI Disease datasets.",
    architecture: ["Biomedical text", "BioBERT encoder", "Disease entities + synonym normalization", "Browser extension"],
    technicalNote: "Joint recognition and normalization; evaluate on unseen synonyms.",
    tags: ["Python", "BioBERT", "NLP", "React"],
    links: [
      // {
      //   label: "View Code",
      //   url: "https://github.com/...",
      //   style: "primary",
      // }
    ]
  },


  {
    title: "Baby Eye Tracking System",
    subtitle: "Software Development Group Project",
    problem: "Vision-related issues in infants are hard to detect early without specialized clinical equipment.",
    solution: "Built a machine learning-based application that tracks baby eye movements using screen-based visual stimuli, aimed at early detection of vision problems.",
    architecture: ["Screen stimulus", "Eye movement capture", "ML processing", "Movement observations"],
    technicalNote: "Prototype aimed at supporting early detection; not a clinical diagnosis.",
    tags: ["Machine Learning", "Python"],
    links: [
      // {
      //   label: "View Code",
      //   url: "https://github.com/TharaganSTH",
      //   style: "primary",
      // }
    ]
  },

  {
    title: "Raspberry Pi Sensor Data Logger",
    subtitle: "Individual IoT Project",
    problem: "Needed a way to continuously capture and visualize environmental readings without manual logging.",
    solution: "Connected a BME280 sensor to a Raspberry Pi Pico W to collect temperature, humidity, and pressure data, with Python scripts to display readings, host a local web server, and log timestamped entries to Google Sheets.",
    architecture: ["BME280 sensor", "Pico W", "Local web server / Sheets"],
    technicalNote: "Collect environmental readings and make logged data accessible.",
    tags: ["Python", "IoT", "Raspberry Pi", "Google Sheets API"],
    links: [
      // {
      //   label: "View Code",
      //   url: "https://github.com/TharaganSTH",
      //   style: "primary",
      // }
    ]
  },

  {
    title: "Excel Sheet Format Converter",
    subtitle: "Individual Java Application",
    problem: "Rockland needed large Excel files manually reformatted, which was slow and error-prone.",
    solution: "Developed a Java application that converts and standardizes Excel sheet formats, automating data formatting using Apache POI to improve accuracy and reduce manual effort.",
    architecture: ["Input Excel file", "Java / Apache POI", "Standardized output"],
    technicalNote: "Automate formatting to reduce repetitive manual work.",
    tags: ["Java", "Apache POI"],
    links: [
      // {
      //   label: "View Code",
      //   url: "https://github.com/TharaganSTH",
      //   style: "primary",
      // }
    ]
  },

  {
    title: "Directed Graph Cycle Detector",
    subtitle: "Algorithm Project",
    problem: "Needed a reliable way to determine whether a directed graph is acyclic.",
    solution: "Implemented a custom graph data structure and a sink elimination algorithm in Java, including input parsing and cycle detection for non-acyclic graphs.",
    architecture: ["Directed graph input", "Sink elimination", "Acyclic / cyclic result"],
    technicalNote: "Remove available sinks until the graph is empty or no sink remains.",
    tags: ["Java", "Data Structures", "Algorithms"],
    links: [
      // {
      //   label: "View Code",
      //   url: "https://github.com/TharaganSTH",
      //   style: "primary",
      // }
    ]
  },
];

function Projects({ mode }) {
  const developer = mode === "developer";
  return (
    <section id="projects" className="section">
      <p className="section-label">Selected Work</p>
      <h2>Projects</h2>

      <div id="projects-list">
        {projects.map((project, index) => (
          <div className="project" key={project.title}>
            {developer && <p className="project-reference">P-{String(index + 1).padStart(3, "0")} / Engineering report</p>}
            <h3>{project.title}</h3>
            <h4>{project.subtitle}</h4>

            <div className="project-info">
                <strong>Problem</strong>
                <p>{project.problem}</p>
            </div>

            <div className="project-info">
                <strong>Solution</strong>
                <p>{project.solution}</p>
            </div>

            {developer && (
              <details className="project-architecture">
                <summary>Technical architecture</summary>
                <ol>{project.architecture.map((node) => <li key={node}>{node}</li>)}</ol>
                <p>{project.technicalNote}</p>
              </details>
            )}

            <div className="project-tags">
                {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                ))}
            </div>

            {project.links?.length > 0 && <div className="project-actions">
                {project.links?.map((link) => (
                    <a
                    key={link.label}
                    href={link.url}
                    className={`project-btn ${link.style ?? "primary"}`}
                    >
                    {link.label}
                    </a>
                ))}
            </div>}

          </div>
        ))}
      </div>
    </section>
  );
}

export default Projects;
