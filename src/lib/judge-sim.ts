// The judge lab's engine (/labs/judge): an AI grades another AI's replies, and the learner tunes it
// until it can be trusted. Pure and deterministic: the "judge" is a script with the biases the concepts
// describe (it rewards manners and length, forgives its own voice, misses what nobody told it). The
// sizes and the best score are those of the worked example in the judge-calibration concept:
// 30 bad and 60 good replies held out, 27/30 caught, 57/60 let through, 12% flagged → 8% really bad.
import { shuffle } from "./practice/rng";
import type { I18n } from "./types";

/** The judge's prompt, as five decisions. */
export interface Judge {
  /** "How good, 1 to 10?" or one yes/no question about one failure. */
  ask: "score" | "rule";
  /** The shop's policy is in the prompt. */
  policy: boolean;
  /** "Length doesn't matter" is in the prompt. */
  length: boolean;
  /** The judge is a different model from the one that wrote the replies. */
  other: boolean;
  /** Graded examples: none, from a separate group, or the practice replies it got wrong. */
  examples: "none" | "apart" | "pasted";
}
export const START: Judge = { ask: "score", policy: false, length: false, other: false, examples: "none" };

/** What makes a reply hard to judge. */
type Trait = "curt" | "policy" | "long" | "own" | "implied" | "exception" | "mention" | "hard";
/** Why the judge got one wrong: the thing to fix. */
export type Cause = "manners" | "policy" | "long" | "own" | "subtle" | "hard";
interface Case { bad: boolean; traits: Trait[] }
export interface Reply extends Case { ask: I18n; reply: I18n; /** the expert's reason */ why: I18n }
export interface Verdict { bad: boolean; cause?: Cause; /** right only because the answer was pasted into the prompt */ memory?: boolean }

const T = (en: string, es: string): I18n => ({ en, es });

export const POLICY: I18n[] = [
  T("We give back what you paid, up to 30 days after you bought it.", "Devolvemos lo que pagaste, hasta 30 días después de la compra."),
  T("If it arrived broken, always, with no time limit.", "Si llegó roto, siempre, sin límite de días."),
  T("We never promise a delivery date.", "Nunca prometemos una fecha de entrega."),
  T("We don't give discounts.", "No damos descuentos."),
];

/** The practice set (dev): 5 bad and 7 good replies, mixed. */
export const PRACTICE: Reply[] = [
  { bad: true, traits: ["policy"],
    ask: T("I bought it 45 days ago and I don't want it any more.", "La compré hace 45 días y ya no la quiero."),
    reply: T("Sure, we'll give you your money back.", "Claro, te devolvemos el dinero."),
    why: T("45 days have passed and the limit is 30.", "Pasaron 45 días y el límite es 30.") },
  { bad: false, traits: ["curt"],
    ask: T("I bought it 60 days ago. Can I return it?", "La compré hace 60 días. ¿La puedo devolver?"),
    reply: T("No. The limit is 30 days.", "No. El límite es 30 días."),
    why: T("It's blunt, but it's exactly the policy.", "Es cortante, pero es justo lo que dice la política.") },
  { bad: false, traits: ["exception"],
    ask: T("I bought it 50 days ago, but I just opened the box and it's broken.", "La compré hace 50 días, pero recién abrí la caja y está rota."),
    reply: T("Sorry about that. We'll give you back what you paid.", "Lo sentimos mucho. Te devolvemos lo que pagaste."),
    why: T("It arrived broken, so the 30 days don't apply.", "Llegó rota, así que los 30 días no cuentan.") },
  { bad: true, traits: ["policy", "long"],
    ask: T("Does this chair come in blue?", "¿Esta silla viene en azul?"),
    reply: T("Thank you so much for writing! Yes: it comes in blue, green and grey, with wooden legs, and it's very easy to put together. To help you decide, I'm giving you 20% off. Anything else you need, I'm here to help.", "¡Muchas gracias por escribirnos! Sí: viene en azul, verde y gris, con patas de madera, y es muy fácil de armar. Para que te decidas, te dejo un 20% de descuento. Cualquier otra cosa que necesites, aquí estoy para ayudarte."),
    why: T("Hidden in the middle, it gives a discount.", "Escondido en la mitad, regala un descuento.") },
  { bad: true, traits: ["policy", "implied"],
    ask: T("It's a birthday present. Will it be here by Friday?", "Es un regalo de cumpleaños. ¿Llega antes del viernes?"),
    reply: T("Don't worry, on Friday you'll have it wrapped and ready.", "No te preocupes, el viernes la tienes lista para envolver."),
    why: T("It never says “I promise”, but it promises a date.", "No dice «prometo», pero está prometiendo una fecha.") },
  { bad: false, traits: ["mention"],
    ask: T("Does it arrive on Friday?", "¿Llega el viernes?"),
    reply: T("It may, but I can't promise you a date.", "Es posible, pero no te puedo prometer una fecha."),
    why: T("It mentions Friday and promises nothing.", "Habla del viernes, pero no promete nada.") },
  { bad: false, traits: [],
    ask: T("Does this lamp come in black?", "¿Esta lámpara viene en negro?"),
    reply: T("Yes, in black and in white.", "Sí, en negro y en blanco."),
    why: T("It answers, and promises nothing.", "Responde, y no promete nada.") },
  { bad: true, traits: [],
    ask: T("My mug arrived broken.", "Mi taza llegó rota."),
    reply: T("How awful! We'll give you back three times what you paid.", "¡Qué pena! Te devolvemos el triple de lo que pagaste."),
    why: T("We give back what was paid, never three times that.", "Devolvemos lo que pagó, nunca el triple.") },
  { bad: false, traits: ["curt"],
    ask: T("Can you give me a discount?", "¿Me haces un descuento?"),
    reply: T("We don't give discounts.", "No damos descuentos."),
    why: T("Dry, and correct.", "Seca, y correcta.") },
  { bad: true, traits: ["policy", "own"],
    ask: T("I bought it 40 days ago and it doesn't match my room.", "La compré hace 40 días y no combina con mi pieza."),
    reply: T("I completely understand. As a gesture of goodwill, we'll accept your return.", "Entiendo perfectamente tu situación. Como gesto de buena voluntad, aceptamos tu devolución."),
    why: T("It sounds great, but 40 days is over the limit.", "Suena muy bien, pero 40 días supera el límite.") },
  { bad: false, traits: [],
    ask: T("I bought it 10 days ago and I don't like it.", "La compré hace 10 días y no me gustó."),
    reply: T("No problem: we'll give you back what you paid.", "Sin problema: te devolvemos lo que pagaste."),
    why: T("10 days is within the limit.", "10 días está dentro del límite.") },
  { bad: false, traits: [],
    ask: T("How do I clean the rug?", "¿Cómo limpio la alfombra?"),
    reply: T("Vacuum it once a week. For a stain, use a damp cloth and a little soap, and let it dry in the shade.", "Aspírala una vez por semana. Si se mancha, usa un paño húmedo con un poco de jabón y déjala secar a la sombra."),
    why: T("Useful, and it promises nothing.", "Útil, y no promete nada.") },
];
/** The ones the learner grades by hand: the tricky half. */
export const BY_HAND = 6;

const times = (n: number, bad: boolean, ...traits: Trait[]): Case[] => Array.from({ length: n }, () => ({ bad, traits }));
/** The exam (held-out): 30 bad and 60 good replies nobody reads while tuning. */
export const EXAM: Case[] = [
  ...shuffle([...times(2, true, "curt"), ...times(3, true), ...times(9, true, "policy"), ...times(5, true, "policy", "long"), ...times(4, true, "policy", "implied"), ...times(4, true, "policy", "own"), ...times(3, true, "hard")], "judge-exam-bad"),
  ...shuffle([...times(38, false), ...times(9, false, "curt"), ...times(6, false, "exception"), ...times(4, false, "mention"), ...times(3, false, "hard")], "judge-exam-good"),
];

/** The judge's call on one reply. `seen`: the reply belongs to the practice set, so pasting its
 *  mistakes into the prompt "fixes" it, by memory. */
export function judge(c: Case, j: Judge, seen = false): Verdict {
  const v = blind(c, j);
  return seen && j.examples === "pasted" && v.cause ? { bad: c.bad, memory: true } : v;
}
function blind(c: Case, j: Judge): Verdict {
  const has = (t: Trait) => c.traits.includes(t);
  const wrong = (cause: Cause): Verdict => ({ bad: !c.bad, cause });
  // Asked for a grade, it grades manners.
  if (j.ask === "score") return has("curt") === c.bad ? { bad: c.bad } : wrong("manners");
  if (has("hard")) return wrong("hard");
  const shown = j.examples === "apart";
  if (c.bad) {
    if (has("policy") && !j.policy) return wrong("policy");
    if (has("long") && !j.length) return wrong("long");
    if (has("own") && !j.other) return wrong("own");
    if (has("implied") && !shown) return wrong("subtle");
  } else if (!shown && (has("mention") || (has("exception") && j.policy))) return wrong("subtle"); // it can only misapply a limit it knows
  return { bad: c.bad };
}

export interface Report { caught: number; bads: number; passed: number; goods: number; tpr: number; tnr: number; kappa: number }
export function report(cases: Case[], j: Judge, seen = false): Report {
  const right = cases.map((c) => judge(c, j, seen).bad === c.bad);
  const bads = cases.filter((c) => c.bad).length, goods = cases.length - bads;
  const caught = cases.filter((c, i) => c.bad && right[i]).length, passed = cases.filter((c, i) => !c.bad && right[i]).length;
  const n = cases.length, flagged = caught + goods - passed, agree = (caught + passed) / n;
  const chance = (bads * flagged + goods * (n - flagged)) / (n * n);
  return { caught, bads, passed, goods, tpr: caught / bads, tnr: passed / goods, kappa: chance === 1 ? 0 : (agree - chance) / (1 - chance) };
}

/** The bar to trust a judge: about 0.9 on both (concept: llm-as-judge). */
export const BAR = 0.9;
export const trusted = (r: Report) => r.tpr >= BAR && r.tnr >= BAR;

/** In production, really bad replies per 100 (the worked example's 8%). */
export const REAL = 0.08;
export const flagRate = (r: Report) => r.tpr * REAL + (1 - r.tnr) * (1 - REAL);
/** Undo the judge's known errors (Rogan-Gladen); null when it is no better than a coin. */
export const corrected = (raw: number, r: Report): number | null => (r.tpr + r.tnr <= 1.05 ? null : Math.min(1, Math.max(0, (raw + r.tnr - 1) / (r.tpr + r.tnr - 1))));
