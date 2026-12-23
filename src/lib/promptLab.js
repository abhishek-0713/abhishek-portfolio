// Logic for the prompt lab. It imitates how a model tends to answer with and
// without each rule. It is an illustration: nothing here calls a model.
export const REPORT = `SPARK ANALYSIS   Sample 1042
C    0.0423 %
Si   0.3127 %
Mn   1.2053 %
P    (unreadable)`;

export const RULES = [
  { id: 'schema', name: 'Follow the schema', prompt: 'Return JSON with exactly these keys: C, Si, Mn, P.' },
  { id: 'precision', name: 'Keep every decimal', prompt: 'Copy numbers exactly as printed. Do not round.' },
  { id: 'nulls', name: 'Admit what is missing', prompt: 'If a value cannot be read, return null. Never estimate.' }
];

const KEYS = { C: 'Carbon', Si: 'silicon', Mn: 'Mn_percent', P: 'phos.' };
const EXACT = { C: 0.0423, Si: 0.3127, Mn: 1.2053 };

/** What the model might return for a set of rules, e.g. { schema: true }. */
export function answer(rules) {
  const out = {};
  for (const key of Object.keys(KEYS)) {
    const value = key === 'P'
      ? (rules.nulls ? null : 0.015)                       // an invented number
      : rules.precision ? EXACT[key] : Number(EXACT[key].toFixed(1));
    out[rules.schema ? key : KEYS[key]] = value;
  }
  return out;
}

/** The checks a validator would run on that answer. */
export function validate(out) {
  const keysOk = Object.keys(KEYS).every(k => k in out) && Object.keys(out).length === 4;
  const [c, si, mn, p] = Object.values(out);
  return [
    { ok: keysOk, text: keysOk ? 'Keys match the schema' : 'Keys do not match, so the database rejects it' },
    { ok: c === EXACT.C && si === EXACT.Si && mn === EXACT.Mn,
      text: c === EXACT.C ? 'Numbers match the report' : 'Numbers were rounded, and carbon now reads as zero' },
    { ok: p === null, text: p === null ? 'The missing value is marked as missing' : 'Phosphorus was invented' }
  ];
}
