// Main projects. Each one fills a section, with a 3D model from
// src/three/formations.js. `ground` is a colour class from styles/base.css.
export const projects = [
  { id: 'spectro', model: 'spectro', ground: 'blue',
    title: 'Spectro-AI reads lab reports nobody can template',
    role: 'Lead, architect and developer',
    text: 'Spectrometer reports come in more than 200 layouts. This agentic service turns them into validated JSON, and it is designed to fail safely instead of guessing.',
    figure: ['Under 30 seconds', 'to structure a report that used to take hours by hand'],
    labels: ['Local model', 'GPT-4o', 'Human review', 'Validated JSON'],
    // Buttons that change the route the sheets take in the 3D model.
    routes: [
      ['Solved locally', 'Qwen2.5-32B runs through Ollama. Pydantic errors go back to the model for up to three retries.'],
      ['Falls back to GPT-4o', 'Takes the reports local extraction cannot solve. Corrected formats are stored in ChromaDB for reuse.'],
      ['Goes to a person', 'Anything still unresolved is sent to human review.']
    ],
    stack: 'Python, FastAPI, Docker, Ollama, OpenAI API, ChromaDB, Pydantic' },
  { id: 'vehicle', model: 'vehicle', ground: 'red',
    title: 'A connected vehicle platform, from development to go-live',
    role: 'Team lead, for a major telecom operator',
    text: 'Devices in each vehicle stream telemetry that becomes live tracking, trip analysis, driver behaviour and vehicle diagnostics.',
    figure: ['Team of 4', 'led through development, deployment and launch'],
    labels: ['HiveMQ and Kafka', 'In-vehicle device'],
    points: [
      'Built Java, Spring Boot and Kafka Streams modules that process telemetry in real time.',
      'Integrated MQTT, Kafka, MongoDB and Redis for secure ingestion, processing and caching.',
      'Installed the platform on client systems and resolved live issues.'],
    stack: 'Java, Spring Boot, Kafka Streams, HiveMQ, MongoDB, Redis, AngularJS, Node.js' },
  { id: 'billing', model: 'billing', ground: 'ink',
    title: 'Interconnect billing, delivered on the client\u2019s own machines',
    role: 'Java backend, Oracle and customer deployment',
    text: 'When traffic crosses networks, one telecom operator owes another. This large-scale system rates that traffic and settles the charges. It is also my closest work to forward deployed engineering.',
    labels: ['Operator A', 'Rate and settle', 'Operator B'],
    points: [
      'Supported a foreign client directly, from environment setup to production troubleshooting after go-live.',
      'Installed Oracle 19c on live client machines.',
      'Owned the Java backend engineering and Oracle database work.',
      'Traced defects across Java code, stored procedures, tables and schemas.'],
    stack: 'Java, Oracle 19c, PL/SQL' }
];

export const githubProjects = [
  { name: 'My Wallet', url: 'https://github.com/abhishek-0713/MyWallet', text: 'Payment wallet REST API. I led design and development, including API design, testing and code review.', stack: 'Java, Spring Boot, JPA, MySQL' },
  { name: 'Kapsi', url: 'https://github.com/abhishek-0713/Kapsi', text: 'Cab booking REST API, built by a team of five that I led.', stack: 'Java, Spring Boot, JDBC, SQL, Swagger UI' }
];
