// Conceptual architecture based on the portfolio's stated work.
// Verification items are suggested checks, not a claim that each test was run.
const projectArchitecture = {
  biomedical: {
    type: "NLP pipeline · research prototype",
    stages: [
      { role: "Input", title: "Biomedical text", description: "Text containing disease mentions; BC5CDR and NCBI Disease are named research datasets." },
      { role: "Encoder", title: "BioBERT", description: "Context-sensitive representation of biomedical tokens." },
      { role: "Joint model", title: "Disease recognition", description: "Recognize disease spans and normalize synonyms; contrastive learning informs training.", outputs: ["Disease entities", "Synonym normalization"] },
      { role: "Interface", title: "Browser extension", description: "Expose biomedical text-understanding results to the user." },
    ],
    input: "Biomedical passages and annotated disease mentions from the named datasets.",
    processing: "Encode text, learn disease entity boundaries and use contrastive learning to generalize across related disease names.",
    output: "Recognized disease mentions and normalized synonym information presented through the browser-extension interface.",
    checks: ["Evaluate on held-out disease synonyms, not just memorized names.", "Compare entity boundaries and normalization results against annotations.", "Inspect ambiguous or unseen biomedical terminology and measure latency before making performance claims."],
  },
  portfolio: {
    type: "Client-side web application · React / Vite",
    stages: [
      { role: "Content", title: "Shared project data", description: "Reusable React components render the same portfolio information in both modes." },
      { role: "State", title: "Portfolio mode hook", description: "Controls the presentation mode and timed transition stages." },
      { role: "Presentation", title: "Mode-specific interface", description: "Scoped theme styles and conditional components present the shared data.", outputs: ["Professional mode", "Developer mode"] },
      { role: "Interaction", title: "Browser UI", description: "Pointer and keyboard interaction, scroll tracking, responsive layout and portrait HUD." },
    ],
    input: "Portfolio content and browser interaction events.",
    processing: "React state, reusable components, custom hooks and CSS coordinate the interface and rendering.",
    output: "One responsive portfolio with two distinct presentations, technical project reports and interactive UI behavior.",
    checks: ["Exercise mode switching, hold cancellation and reduced motion.", "Check responsive layouts and keyboard navigation.", "Run lint, production build and developer-mode regression tests."],
  },
  eyeTracking: {
    type: "Machine learning pipeline · group prototype",
    stages: [
      { role: "Input", title: "Visual stimulus", description: "Screen-based targets intended to elicit eye movement." },
      { role: "Acquisition", title: "Eye movement data", description: "Capture observations during the stimulus task." },
      { role: "Processing", title: "ML analysis", description: "Process captured observations to identify eye-movement patterns." },
      { role: "Output", title: "Movement observations", description: "Present observations for review; not a clinical diagnosis." },
    ],
    input: "Screen-based visual stimuli and corresponding eye-movement observations.",
    processing: "Link stimulus presentation to captured movement data and apply machine-learning analysis to the observations.",
    output: "Eye-movement patterns for review in an early-detection research prototype.",
    checks: ["Check the alignment of stimulus and recorded observations.", "Identify missing, noisy or unusable captures.", "Evaluate the model independently of clinical diagnosis; protect sensitive data."],
  },
  sensorLogger: {
    type: "Device-to-dashboard · IoT data pipeline",
    stages: [
      { role: "Sensor", title: "BME280", description: "Measure temperature, humidity and atmospheric pressure." },
      { role: "Edge device", title: "Raspberry Pi Pico W", description: "Python-based sensor acquisition and preparation of timestamped readings." },
      { role: "Distribution", title: "Data publishing", description: "Make sensor values accessible through local visualization and logging.", outputs: ["Local web server", "Google Sheets API"] },
    ],
    input: "Temperature, humidity and pressure readings from the BME280.",
    processing: "Acquire readings on the Pico W, prepare the values and share them using the local web server and Google Sheets integration.",
    output: "Current readings in a local web view and timestamped environmental readings in Google Sheets.",
    checks: ["Check units and plausible sensor values.", "Verify timestamps and handling of missing sensor readings.", "Check Wi-Fi/API interruption and reconnection behavior before relying on continuous logging."],
  },
  excelConverter: {
    type: "File transformation · Java desktop application",
    stages: [
      { role: "Input", title: "Source workbook", description: "Excel files that need standardized formatting." },
      { role: "Read", title: "Apache POI", description: "Read workbook structure and cell data from Java." },
      { role: "Transform", title: "Formatting logic", description: "Apply the expected layout and standardization rules." },
      { role: "Output", title: "Converted workbook", description: "Produce consistently formatted Excel data for the business workflow." },
    ],
    input: "Excel worksheets supplied for format conversion.",
    processing: "Read the source data with Apache POI, apply the conversion and formatting rules, and write the standardized workbook.",
    output: "An Excel workbook in the expected format, reducing repetitive manual formatting.",
    checks: ["Compare converted rows against the source to detect loss or unintended changes.", "Test blank cells, unexpected values and missing columns.", "Check memory and processing time on representative large workbooks."],
  },
  graphDetector: {
    type: "Algorithm · directed graph analysis",
    stages: [
      { role: "Input", title: "Directed graph", description: "Parse vertices and directed edges." },
      { role: "Representation", title: "Custom graph structure", description: "Represent the vertices and their outgoing edges." },
      { role: "Algorithm", title: "Sink elimination", description: "Repeatedly remove vertices with no outgoing edges." },
      { role: "Decision", title: "Acyclic or cyclic", description: "Classify based on whether vertices remain.", outputs: ["Empty graph → acyclic", "Remaining vertices with no sink → cycle"] },
    ],
    input: "Directed edges and vertices parsed into a custom Java graph data structure.",
    processing: "Find sinks, remove them and their incident edges, and repeat until the graph is empty or no further sink can be removed.",
    output: "A determination of whether the directed graph contains a cycle.",
    checks: ["Test a simple chain, disconnected acyclic components and an empty graph.", "Test a directed cycle and a self-loop.", "Ensure removal updates edge information consistently; measure complexity for the chosen data structure."],
  },
};

export default projectArchitecture;
