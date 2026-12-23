// Each group becomes a 3D tower and each item becomes one floor of it.
// The towers hold up to 64 items in total. `colour` is a name from
// src/three/palette.js.
export const skillGroups = [
  { short: 'AI', name: 'Agentic and generative AI', colour: 'blue', items: [
    'Agentic workflows', 'Generative AI', 'Prompt engineering', 'Structured output', 'Human-in-the-loop',
    'ChromaDB vector search', 'Pydantic', 'OpenAI API (GPT-4o)', 'Qwen2.5-32B', 'Ollama', 'Local LLM inference',
    'LangChain (during development)', 'LLM evaluation (during development)'] },
  { short: 'With AI', name: 'Building with AI tools', colour: 'red', items: [
    'Website development', 'Bug fixing', 'Error checking', 'Prompt writing', 'HTML', 'CSS'] },
  { short: 'Code', name: 'Languages and backend', colour: 'yellow', items: [
    'Java 8', 'Python', 'Spring Boot', 'FastAPI', 'REST APIs', 'Microservices', 'Hibernate', 'SQL', 'PL/SQL',
    'JavaScript', 'Node.js', 'AngularJS'] },
  { short: 'Data', name: 'Data and databases', colour: 'ink', items: [
    'Oracle 19c', 'Oracle APEX', 'MongoDB', 'Redis', 'MySQL', 'Kafka Streams'] },
  { short: 'Cloud', name: 'Cloud, IoT and DevOps', colour: 'teal', items: [
    'Docker', 'AWS', 'Apache Kafka', 'MQTT', 'HiveMQ', 'NGINX', 'HAProxy', 'Tomcat', 'CentOS Linux', 'Maven', 'Git', 'SVN'] },
  { short: 'Delivery', name: 'Forward deployed delivery', colour: 'sky', items: [
    'Client installation', 'Production debugging', 'Customer-facing support', 'System design',
    'Event-driven architecture', 'Team leadership', 'Agile'] }
];
