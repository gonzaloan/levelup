// What senior postings ask for, counted from their text. Pure: no network, no files.

const SENIOR = /\b(staff|principal|lead|distinguished|architect|forward deployed|fde|specialist)\b/i;
const ENGINEERING = /engineer|architect|developer|technologist/i;
const OTHER_JOBS = /recruit|sales develop|account exec|counsel|legal|marketing|finance|talent|designer|data center|mechanical|electrical|hardware|silicon|asic|policy|procurement|facilities|research scientist|customer success|product manager|program manager|frontend|\bios\b|android|mobile/i;
const CUSTOMER = /forward deployed|\bfde\b|solutions? architect|ai architect|specialist/i;
const AI_TITLE = /\b(ai|llm|agents?|agentic|genai|ml|machine learning)\b/i;
const AI_TEXT = /\b(llms?|agentic|generative ai|genai|ai agents?)\b/i;
const BACKEND = /backend|infrastructure|platform|distributed|reliability|systems|software engineer/i;

/** The three families of senior roles the guide prepares for; anything else is null. */
export function family({ title, text }) {
  if (!SENIOR.test(title) || !ENGINEERING.test(title) || OTHER_JOBS.test(title)) return null;
  if (CUSTOMER.test(title)) return AI_TEXT.test(text) ? "customer" : null;
  if (AI_TITLE.test(title)) return "ai";
  return BACKEND.test(title) ? "backend" : null;
}

/** One posting published for ten cities is one posting. */
export function unique(postings) {
  const seen = new Map();
  for (const p of postings) {
    const key = `${p.company}|${p.title.trim()}|${p.text.slice(0, 200)}`;
    if (!seen.has(key)) seen.set(key, p);
  }
  return [...seen.values()];
}

/** Share of postings that match, with every company weighing the same: a big employer can't set the number. */
export function share(postings, match) {
  const re = new RegExp(match, "i");
  const byCompany = new Map();
  for (const p of postings) {
    const c = byCompany.get(p.company) ?? { hits: 0, all: 0 };
    c.all++;
    if (re.test(p.text)) c.hits++;
    byCompany.set(p.company, c);
  }
  if (!byCompany.size) return 0;
  return [...byCompany.values()].reduce((sum, c) => sum + c.hits / c.all, 0) / byCompany.size;
}
