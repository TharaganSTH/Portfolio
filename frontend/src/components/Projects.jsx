import ProjectArchitecture from "./ProjectArchitecture";
import projectArchitecture from "../data/projectArchitecture";

const projects = [
  {
    title: "Disease NER & Synonym Generalization",
    subtitle: "Final Year Research Project",
    problem: "Biomedical models struggle with unseen disease synonyms.",
    solution: "Developed a biomedical disease recognition and synonym-generalization model using BioBERT, contrastive learning, and the BC5CDR and NCBI Disease datasets, with a browser extension that detects disease mentions and displays synonym information. The model and extension are maintained in separate public repositories.",
    architecture: projectArchitecture.biomedical,
    technicalNote: "Joint recognition and normalization; evaluate on unseen synonyms. The public model repository excludes large trained model files.",
    tags: ["Python", "BioBERT", "PyTorch", "FastAPI", "NLP", "JavaScript", "HTML", "CSS"],
    links: [
      { label: "View Model Code", url: "https://github.com/TharaganSTH/SynonymNERmodel", style: "primary", external: true },
      { label: "View Extension Code", url: "https://github.com/TharaganSTH/ExtensionFE", style: "secondary", external: true },
      // {
      //   label: "View Code",
      //   url: "https://github.com/...",
      //   style: "primary",
      // }
    ]
  },


  {
    title: "Dual-Mode Developer Portfolio",
    subtitle: "Individual Web Application",
    problem: "A professional portfolio needs to communicate qualifications clearly while still demonstrating technical skills and individual interests.",
    solution: "Built this responsive React and Vite portfolio with shared project data, a professional presentation and an interactive developer workspace. Implemented mode switching, portrait hold interaction, scroll progress, technical project reports and responsive layouts.",
    architecture: projectArchitecture.portfolio,
    technicalNote: "One React application shares its content and changes presentation through mode state, custom hooks and scoped CSS.",
    tags: ["JavaScript", "React", "Vite", "HTML", "CSS"],
    links: [
      { label: "View Code", url: "https://github.com/TharaganSTH/Portfolio", style: "primary", external: true },
    ],
  },

  {
    title: "Client Review & Feedback Portal",
    subtitle: "Acumen Intelligence — Internal Application",
    summary: "Contributed to the development of an internal web application for reviewing creative work and collecting client feedback.",
    tags: ["JavaScript", "Python", "React", "Next.js", "FastAPI", "PostgreSQL"],
  },

  {
    title: "Customer Relationship Management Application",
    subtitle: "Acumen Intelligence — Internal Application",
    summary: "Contributed to the development of a web-based CRM application for organizing and managing business contact information.",
    tags: ["JavaScript", "Node.js", "Express.js", "MySQL", "Vite", "Tailwind CSS"],
  },

  {
    title: "Baby Eye Tracking System",
    subtitle: "Software Development Group Project",
    problem: "Vision-related issues in infants are hard to detect early without specialized clinical equipment.",
    solution: "Built a machine learning-based application that tracks baby eye movements using screen-based visual stimuli, aimed at early detection of vision problems.",
    architecture: projectArchitecture.eyeTracking,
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
    architecture: projectArchitecture.sensorLogger,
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
    architecture: projectArchitecture.excelConverter,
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
    architecture: projectArchitecture.graphDetector,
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
            {developer && <p className="project-reference">P-{String(index + 1).padStart(3, "0")} / {project.architecture ? "Engineering report" : "Industry project"}</p>}
            <h3>{project.title}</h3>
            <h4>{project.subtitle}</h4>

            {project.summary ? (
              <div className="project-info">
                <strong>Project overview</strong>
                <p>{project.summary}</p>
              </div>
            ) : (
              <>
                <div className="project-info">
                  <strong>Problem</strong>
                  <p>{project.problem}</p>
                </div>

                <div className="project-info">
                  <strong>Solution</strong>
                  <p>{project.solution}</p>
                </div>
              </>
            )}

            {developer && project.architecture && (
              <ProjectArchitecture architecture={project.architecture} technicalNote={project.technicalNote} />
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
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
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

