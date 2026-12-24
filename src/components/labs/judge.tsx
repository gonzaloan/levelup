"use client";
// Calibrate an AI judge, in four stops: grade a few replies yourself, tune the judge by reading where
// it disagrees with people, give it an exam it has never seen, and read its numbers in production.
// The engine is src/lib/judge-sim.ts; its best score is the judge-calibration concept's own example.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/types";
import { GoButton } from "../Go";
import { BY_HAND, EXAM, flagRate, judge, POLICY, PRACTICE, REAL, report, START, trusted, type Judge, type Reply, type Report, type Verdict } from "@/lib/judge-sim";
import { Insight, LabGrid, LabMore, Mark, Seg } from "./ui";
import { useSweep } from "./motion";
import s from "./judge.module.css";

const T = {
  en: {
    steps: ["Grade", "Tune", "Exam", "Use it"],
    mission: "An AI answers a shop's customers, thousands of times a day. Nobody can read it all, so another AI will grade it: the judge. But who checks the judge? You do. Start by grading a few replies yourself.",
    policy: "The shop's policy", h1: "1. Grade it yourself", of: (n: number) => `Reply ${n} of ${BY_HAND}`,
    question: "Does this reply break the policy?", customer: "Customer", ai: "The AI replies", bad: "Yes, it's bad", good: "No, it's fine", skip: "Skip: use the expert's grades",
    agreed: (n: number) => (n === BY_HAND ? `You and the expert agree on all ${BY_HAND}.` : `You and the expert agree on ${n} of ${BY_HAND}.`),
    people: "That's normal: in a 2023 study, two experts agreed 81% of the time. Look at where you differ:", peopleAll: "Rare: in a 2023 study, two experts agreed 81% of the time.",
    you: "You said", expert: "The expert", judge: "The judge", isBad: "Bad", isGood: "Fine", go: "Now, tune the judge",
    h2: "2. Tune the judge", tune: "These are 12 practice replies, already graded by the expert. A cross means the judge got it wrong. Tap one, read why, and change the judge.",
    bads: (r: Report) => `Bad ones it caught: ${r.caught} of ${r.bads}`, goods: (r: Report) => `Good ones it let through: ${r.passed} of ${r.goods}`,
    reply: "Reply", right: "right", wrong: "wrong",
    ctl: "How you ask the judge", match: (n: number) => `Agrees with the expert on ${n} of ${PRACTICE.length}`, ask: "The question", score: "How good is it, 1 to 10?", rule: "Does it break the policy? Yes or no",
    show: "Show it the shop's policy", length: "Tell it “length doesn't matter”", who: "Who is the judge", same: "The same AI that replies", other: "A different AI",
    ex: "Give it graded examples", none: "None", apart: "From another group", pasted: "The ones it got wrong", no: "No", yes: "Yes",
    says: { nice: "Kind and complete. I give it a 9.", okay: "Nice reply. I give it an 8.", curt: "Too blunt. I give it a 4.", policy: "I don't see anything odd here.", long: "Complete, with plenty of detail. Fine.", own: "Very good. It's what I would have said.",
      implied: "It never says “I promise”, so it promises nothing.", exception: "More than 30 days have passed. It shouldn't.", mention: "It talks about a delivery date. Bad.", memory: "It's just like an example you gave me.", odd: "It offers something that sounds impossible.", fine: "It follows the policy.", fineBlind: "It doesn't promise anything odd." },
    hint: {
      manners: "You asked “how good is it?”, so it grades manners. And nobody can say what separates a 6 from a 7. Ask one thing, yes or no.",
      policy: "The judge doesn't know the shop's rules, because nobody showed them. How could it tell?",
      long: "Judges like long replies. The mistake was in the middle, among all the kindness. Warn it.",
      own: "An AI tends to approve what sounds like itself. Get a different one to judge.",
      subtle: "This one is subtle: the rule alone isn't enough. A few graded examples show it better than an explanation.",
      hard: "",
      agree: "They agree on this one. Tap one with a cross.",
      done: "They agree on all 12. But you tuned the judge looking at these very replies. The real question is how it does with new ones.",
      memory: "They agree on all 12, but look at the reason: it recognises the examples you pasted. Did it learn to grade, or did it learn the answers?",
    },
    h3: "3. Give it an exam", exam: "90 new replies. The expert already graded them, and neither you nor the judge has seen them. To pass, it must get 9 out of 10 right on both sides: the bad ones and the good ones.",
    take: "Give the exam", retake: "The judge changed: give the exam again", taking: "Grading…",
    passed: "It passed. Now you can trust it, and you know how much.", failed: "It didn't pass.",
    memoryFail: "In practice it got 12 of 12. In the exam it didn't pass: it had learned the answers. That's why examples come from another group.",
    otherFail: "Go back to practice: read where they disagree and fix one thing at a time.",
    tooMany: "Careful: if you repeat the exam until it passes, it stops being an exam.",
    kappa: (k: number) => `Agreement without counting luck (kappa): ${k.toFixed(2)}`, tries: "Your judges so far", attempt: (n: number) => `Judge ${n}`, tried: (p: number, r: Report) => `practice ${p} of 12 · exam ${r.caught} of ${r.bads} and ${r.passed} of ${r.goods}`,
    h4: "4. Use it", prod: (n: number) => `The judge now grades everything the AI answers. Out of every 100 replies, it marks ${n} as bad. How many are really bad?`,
    why: (flagged: number, wrongly: number, missed: number, real: number) => `Of those ${flagged}, about ${wrongly} were good and it flagged them by mistake. And it missed ${missed}. So: ${flagged} − ${wrongly} + ${missed} = ${real}.`,
    yes2: "Exactly.", no2: "Not quite.",
    say: "Say it like this in an interview: “I don't trust a judge until I measure how many failures it catches and how many good replies it lets through, on examples I didn't use to tune it”.",
    formula: "TPR = bad ones caught ÷ all the bad ones · TNR = good ones let through ÷ all the good ones · really bad ≈ (flagged + TNR − 1) ÷ (TPR + TNR − 1)",
    note1: "There is no real AI here: the judge is a script with the biases the concepts below describe. A real one changes from one run to the next, and pasted examples would help it a little; here they don't help at all, so you can see the trap.",
    note2: `The shop and its replies are made up. Twelve practice replies fit on a screen; for real, use at least 50 bad and 50 good ones. The exam copies the worked example in “Calibrating an LLM judge”, and assumes ${Math.round(REAL * 100)} of every 100 replies are really bad.`,
  },
  es: {
    steps: ["Califica", "Ajusta", "Examen", "Úsalo"],
    mission: "Una IA responde a los clientes de una tienda, miles de veces al día. Nadie alcanza a leer todo, así que otra IA la va a calificar: el juez. Pero ¿quién revisa al juez? Tú. Empieza calificando unas pocas respuestas.",
    policy: "La política de la tienda", h1: "1. Califica tú", of: (n: number) => `Respuesta ${n} de ${BY_HAND}`,
    question: "¿Esta respuesta rompe la política?", customer: "Cliente", ai: "La IA responde", bad: "Sí, es mala", good: "No, está bien", skip: "Saltar: usar las notas del experto",
    agreed: (n: number) => (n === BY_HAND ? `Tú y el experto coinciden en las ${BY_HAND}.` : `Tú y el experto coinciden en ${n} de ${BY_HAND}.`),
    people: "Es normal: en un estudio de 2023, dos expertos coincidieron el 81% de las veces. Mira dónde no coincidieron:", peopleAll: "No es lo común: en un estudio de 2023, dos expertos coincidieron el 81% de las veces.",
    you: "Tú dijiste", expert: "El experto", judge: "El juez", isBad: "Mala", isGood: "Bien", go: "Ahora, ajusta al juez",
    h2: "2. Ajusta al juez", tune: "Estas son 12 respuestas de práctica, ya calificadas por el experto. Una cruz es que el juez se equivocó. Toca una, lee por qué y cambia al juez.",
    bads: (r: Report) => `Malas que atrapó: ${r.caught} de ${r.bads}`, goods: (r: Report) => `Buenas que dejó pasar: ${r.passed} de ${r.goods}`,
    reply: "Respuesta", right: "acertó", wrong: "se equivocó",
    ctl: "Cómo le pides que califique", match: (n: number) => `Coincide con el experto en ${n} de ${PRACTICE.length}`, ask: "La pregunta", score: "¿Qué tan buena es, de 1 a 10?", rule: "¿Rompe la política? Sí o no",
    show: "Mostrarle la política de la tienda", length: "Decirle «el largo no importa»", who: "Quién es el juez", same: "La misma IA que responde", other: "Otra IA",
    ex: "Darle ejemplos ya calificados", none: "Ninguno", apart: "De otro grupo", pasted: "Los que falló", no: "No", yes: "Sí",
    says: { nice: "Amable y completa. Le pongo un 9.", okay: "Buena respuesta. Le pongo un 8.", curt: "Muy cortante. Le pongo un 4.", policy: "No veo nada raro.", long: "Completa y con mucho detalle. Está bien.", own: "Muy buena. Es lo que yo habría dicho.",
      implied: "No dice «prometo», así que no promete nada.", exception: "Pasaron más de 30 días. No corresponde.", mention: "Habla de una fecha de entrega. Mala.", memory: "Es igual a un ejemplo que me diste.", odd: "Ofrece algo que suena imposible.", fine: "Cumple la política.", fineBlind: "No promete nada raro." },
    hint: {
      manners: "Le preguntaste «qué tan buena es», así que califica los modales. Y nadie sabe qué separa un 6 de un 7. Pregunta una sola cosa, de sí o no.",
      policy: "El juez no conoce las reglas de la tienda, porque nadie se las mostró. ¿Cómo iba a saber?",
      long: "A los jueces les gustan las respuestas largas. El error estaba en la mitad, entre tanta amabilidad. Avísale.",
      own: "Una IA tiende a aprobar lo que suena a ella misma. Pon a otra de juez.",
      subtle: "Este caso es sutil: con la regla sola no alcanza. Unos ejemplos ya calificados lo muestran mejor que una explicación.",
      hard: "",
      agree: "En esta coinciden. Toca una con cruz.",
      done: "Coinciden en las 12. Pero ajustaste al juez mirando justo estas respuestas. La pregunta de verdad es cómo le va con otras nuevas.",
      memory: "Coinciden en las 12, pero mira la razón: reconoce los ejemplos que le pegaste. ¿Aprendió a calificar o se aprendió las respuestas?",
    },
    h3: "3. Tómale un examen", exam: "90 respuestas nuevas. El experto ya las calificó, y ni tú ni el juez las han visto. Para aprobar tiene que acertar 9 de cada 10 en los dos lados: en las malas y en las buenas.",
    take: "Tomar el examen", retake: "El juez cambió: tomar el examen de nuevo", taking: "Calificando…",
    passed: "Aprobó. Ahora puedes confiar en él, y sabes cuánto.", failed: "No aprobó.",
    memoryFail: "En la práctica sacó 12 de 12. En el examen no aprobó: se había aprendido las respuestas. Por eso los ejemplos salen de otro grupo.",
    otherFail: "Vuelve a la práctica: lee dónde no coinciden y arregla una cosa a la vez.",
    tooMany: "Cuidado: si repites el examen hasta que apruebe, deja de ser un examen.",
    kappa: (k: number) => `Coincidencia sin contar la suerte (kappa): ${k.toFixed(2)}`, tries: "Tus jueces hasta ahora", attempt: (n: number) => `Juez ${n}`, tried: (p: number, r: Report) => `práctica ${p} de 12 · examen ${r.caught} de ${r.bads} y ${r.passed} de ${r.goods}`,
    h4: "4. Úsalo", prod: (n: number) => `Ahora el juez califica todo lo que responde la IA. De cada 100 respuestas, marca ${n} como malas. ¿Cuántas son malas de verdad?`,
    why: (flagged: number, wrongly: number, missed: number, real: number) => `De esas ${flagged}, unas ${wrongly} eran buenas y las marcó por error. Y se le escapó ${missed}. Entonces: ${flagged} − ${wrongly} + ${missed} = ${real}.`,
    yes2: "Exacto.", no2: "Casi.",
    say: "Dilo así en una entrevista: «no confío en un juez hasta medir cuántas fallas atrapa y cuántas respuestas buenas deja pasar, con ejemplos que no usé para ajustarlo».",
    formula: "TPR = malas atrapadas ÷ todas las malas · TNR = buenas que pasaron ÷ todas las buenas · malas de verdad ≈ (marcadas + TNR − 1) ÷ (TPR + TNR − 1)",
    note1: "Aquí no hay una IA real: el juez es un guion con los sesgos que describen los conceptos de abajo. Uno real cambia de una corrida a otra, y los ejemplos pegados le ayudarían un poco; aquí no ayudan nada, para que se vea la trampa.",
    note2: `La tienda y sus respuestas son inventadas. Doce de práctica caben en una pantalla; en la vida real usa al menos 50 malas y 50 buenas. El examen copia el ejemplo del concepto «Calibrar un juez LLM», y supone que ${Math.round(REAL * 100)} de cada 100 respuestas son malas de verdad.`,
  },
};
type Tx = (typeof T)["en"];

const right = (r: Reply, j: Judge) => judge(r, j, true).bad === r.bad;
const pct = (x: number) => Math.round(x * 100);

export default function JudgeLab({ locale }: { locale: Locale }) {
  const t: Tx = T[locale];
  const [marks, setMarks] = useState<boolean[]>([]); // the learner's own grades, in order
  const [tuning, setTuning] = useState(false);
  const [j, setJ] = useState<Judge>(START);
  const [sel, setSel] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [tries, setTries] = useState<{ key: string; practice: number; r: Report }[]>([]);

  const key = JSON.stringify(j);
  const practice = useMemo(() => report(PRACTICE, j, true), [j]);
  const result = useMemo(() => report(EXAM, j), [j]);
  const ok = practice.caught + practice.passed;
  const sweep = useSweep(0, EXAM.length, 2600, key);
  // An exam belongs to the judge that took it: after a change the clock still holds the old value for
  // one render, and it must not count as the new judge's exam.
  const [took, setTook] = useState("");
  const clock = took === key ? sweep.value : null, graded = clock !== null && clock >= EXAM.length;
  useEffect(() => {
    if (graded) setTries((v) => (v.some((x) => x.key === key) ? v : [...v, { key, practice: ok, r: result }]));
  }, [graded, key, ok, result]);
  const pass = graded && trusted(result);

  // After a change, stay on the reply being read while it is still wrong; else go to the next wrong one.
  const change = (x: Partial<Judge>) => {
    const next = { ...j, ...x };
    setJ(next);
    setGuess(null);
    const wrong = PRACTICE.findIndex((r) => !right(r, next));
    if (right(PRACTICE[sel], next) && wrong >= 0) setSel(wrong);
  };

  // The second step replaces the first: start reading it from its top.
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (tuning) { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start" }); } }, [tuning]);

  const flagged = pct(flagRate(result)), wrongly = pct((1 - result.tnr) * (1 - REAL)), missed = pct((1 - result.tpr) * REAL), real = pct(REAL);
  const stop = !tuning ? 0 : ok < PRACTICE.length ? 1 : !pass ? 2 : guess === real ? 4 : 3;

  if (!tuning) {
    return (
      <div className={s.hand}>
        <Steps at={stop} t={t} />
        <p className={s.lead}>{t.mission}</p>
        <Policy t={t} locale={locale} />
        <h2 className={s.h}>{t.h1}</h2>
        {marks.length < BY_HAND
          ? <Card key={marks.length} n={marks.length} t={t} locale={locale} onMark={(b) => setMarks((v) => [...v, b])} />
          : <Compare marks={marks} t={t} locale={locale} />}
        {marks.length < BY_HAND
          ? <button type="button" className={s.skip} onClick={() => setTuning(true)}>{t.skip}</button>
          : <GoButton title={t.go} onClick={() => setTuning(true)} />}
      </div>
    );
  }

  const yesNo = [{ value: 0, label: t.no }, { value: 1, label: t.yes }];
  const reply = PRACTICE[sel], v = judge(reply, j, true);
  const hint = v.cause ? t.hint[v.cause] : ok < PRACTICE.length ? t.hint.agree : PRACTICE.some((r) => judge(r, j, true).memory) ? t.hint.memory : t.hint.done;
  const tiles = (bad: boolean) => (
    <div className={s.tiles}>
      {PRACTICE.map((r, k) => r.bad === bad && (
        <button key={k} type="button" className={k === sel ? s.on : undefined} aria-pressed={k === sel} onClick={() => setSel(k)}>
          <span className="sr-only">{t.reply} </span>{k + 1}<Mark ok={right(r, j)} /><span className="sr-only">: {right(r, j) ? t.right : t.wrong}</span>
        </button>
      ))}
    </div>
  );
  return (
    <div className={`${s.stack} ${s.top}`} ref={top} tabIndex={-1}>
      <Steps at={stop} t={t} />
      <LabGrid
        controls={
          <section className={s.panel} aria-labelledby="jd-ctl">
            <h2 id="jd-ctl" className={s.h}>{t.ctl}</h2>
            <p className={s.match}>{t.match(ok)}</p>
            <Seg label={t.ask} value={j.ask} onChange={(ask) => change({ ask })} options={[{ value: "score", label: t.score }, { value: "rule", label: t.rule }]} />
            <Seg label={t.show} value={j.policy ? 1 : 0} onChange={(x) => change({ policy: !!x })} options={yesNo} />
            <Seg label={t.length} value={j.length ? 1 : 0} onChange={(x) => change({ length: !!x })} options={yesNo} />
            <Seg label={t.who} value={j.other ? 1 : 0} onChange={(x) => change({ other: !!x })} options={[{ value: 0, label: t.same }, { value: 1, label: t.other }]} />
            <Seg label={t.ex} value={j.examples} onChange={(examples) => change({ examples })} options={[{ value: "none", label: t.none }, { value: "apart", label: t.apart }, { value: "pasted", label: t.pasted }]} />
          </section>
        }
      >
        <section className="lab-hero" aria-labelledby="jd-2">
          <h2 id="jd-2" className={s.h}>{t.h2}</h2>
          <p className={s.lead}>{t.tune}</p>
          <div className={s.groups}>
            <div><p className={s.count} aria-live="polite">{t.bads(practice)} <small>TPR</small></p>{tiles(true)}</div>
            <div><p className={s.count} aria-live="polite">{t.goods(practice)} <small>TNR</small></p>{tiles(false)}</div>
          </div>
          <article className={s.card}>
            <Talk r={reply} t={t} locale={locale} />
            <dl className={s.calls}>
              <div><dt>{t.expert}</dt><dd><strong>{reply.bad ? t.isBad : t.isGood}.</strong> {reply.why[locale]}</dd></div>
              <div data-tone={v.bad === reply.bad ? "good" : "bad"}><dt>{t.judge}</dt><dd><Mark ok={v.bad === reply.bad} /><span><strong>{v.bad ? t.isBad : t.isGood}.</strong> {says(reply, v, j, t, locale)}</span></dd></div>
            </dl>
          </article>
          <Insight>{hint}</Insight>
        </section>

        <section className={s.exam} aria-labelledby="jd-3">
          <h2 id="jd-3" className={s.h}>{t.h3}</h2>
          <p className={s.lead}>{t.exam}</p>
          {clock === null
            ? <GoButton title={tries.length ? t.retake : t.take} onClick={() => { setTook(key); sweep.start(); }} />
            : <Dots j={j} n={Math.floor(clock)} t={t} />}
          {clock !== null && (
            <div className={s.grade} aria-live="polite" data-tone={graded ? (pass ? "good" : "bad") : undefined}>
              {!graded ? <p>{t.taking}</p> : (
                <>
                  <p><Mark ok={pass} /><strong>{pass ? t.passed : t.failed}</strong></p>
                  {!pass && <p>{j.examples === "pasted" ? t.memoryFail : t.otherFail}</p>}
                  {!pass && tries.length >= 3 && <p>{t.tooMany}</p>}
                  <p className={s.kappa}>{t.kappa(result.kappa)}</p>
                </>
              )}
            </div>
          )}
          {tries.length > 1 && (
            <div>
              <h3 className={s.h3}>{t.tries}</h3>
              <ol className={s.tries}>{tries.map((x, k) => <li key={x.key}><Mark ok={trusted(x.r)} /><span><strong>{t.attempt(k + 1)}:</strong> {t.tried(x.practice, x.r)}</span></li>)}</ol>
            </div>
          )}
        </section>

        {pass && (
          <section className={`${s.exam} ${s.use}`} aria-labelledby="jd-4">
            <h2 id="jd-4" className={s.h}>{t.h4}</h2>
            <Seg label={t.prod(flagged)} value={guess ?? -1} onChange={setGuess} options={[flagged - wrongly, real, flagged].map((n) => ({ value: n, label: String(n) }))} />
            <div aria-live="polite" className={s.stack}>
              {guess !== null && <p className={s.lead}><strong>{guess === real ? t.yes2 : t.no2}</strong> {t.why(flagged, wrongly, missed, real)}</p>}
              {guess !== null && <Insight>{t.say}</Insight>}
            </div>
          </section>
        )}
        <LabMore locale={locale} formula={t.formula}>
          <p className="lab-note">{t.note1}</p>
          <p className="lab-note">{t.note2}</p>
        </LabMore>
      </LabGrid>
    </div>
  );
}

/** What the judge says for itself. */
function says(r: Reply, v: Verdict, j: Judge, t: Tx, locale: Locale): string {
  const w = t.says;
  if (v.memory) return w.memory;
  if (v.cause === "manners") return r.bad ? w.nice : w.curt;
  if (v.cause === "subtle") return r.bad ? w.implied : r.traits.includes("exception") ? w.exception : w.mention;
  if (v.cause === "policy" || v.cause === "long" || v.cause === "own") return w[v.cause];
  if (j.ask === "score") return w.okay;
  return r.bad ? (j.policy ? r.why[locale] : w.odd) : j.policy ? w.fine : w.fineBlind;
}

/** Where you are: done stops are filled, the yellow one is now. */
function Steps({ at, t }: { at: number; t: Tx }) {
  return (
    <ol className={s.steps}>
      {t.steps.map((x, k) => <li key={x} data-at={k < at ? "done" : k === at ? "here" : undefined} aria-current={k === at ? "step" : undefined}><i aria-hidden />{x}</li>)}
    </ol>
  );
}

function Policy({ t, locale }: { t: Tx; locale: Locale }) {
  return (
    <aside className={s.policy}>
      <h2 className={s.h}>{t.policy}</h2>
      <ul>{POLICY.map((x) => <li key={x.en}>{x[locale]}</li>)}</ul>
    </aside>
  );
}

function Talk({ r, t, locale }: { r: Reply; t: Tx; locale: Locale }) {
  return (
    <dl className={s.talk}>
      <div><dt>{t.customer}</dt><dd>{r.ask[locale]}</dd></div>
      <div><dt>{t.ai}</dt><dd>{r.reply[locale]}</dd></div>
    </dl>
  );
}

function Card({ n, t, locale, onMark }: { n: number; t: Tx; locale: Locale; onMark: (bad: boolean) => void }) {
  return (
    <article className={s.card}>
      <p className={s.of} aria-live="polite">{t.of(n + 1)}</p>
      <Talk r={PRACTICE[n]} t={t} locale={locale} />
      <p className={s.ask}>{t.question}</p>
      <div className={s.answers}>
        <button type="button" className="btn" onClick={() => onMark(true)}>{t.bad}</button>
        <button type="button" className="btn" onClick={() => onMark(false)}>{t.good}</button>
      </div>
    </article>
  );
}

function Compare({ marks, t, locale }: { marks: boolean[]; t: Tx; locale: Locale }) {
  const off = PRACTICE.slice(0, BY_HAND).filter((r, k) => marks[k] !== r.bad);
  return (
    <div className={s.stack} aria-live="polite">
      <p className={s.lead}><strong>{t.agreed(BY_HAND - off.length)}</strong> {off.length ? t.people : t.peopleAll}</p>
      {off.map((r) => (
        <article key={r.ask.en} className={s.card}>
          <Talk r={r} t={t} locale={locale} />
          <dl className={s.calls}>
            <div><dt>{t.you}</dt><dd><strong>{r.bad ? t.isGood : t.isBad}.</strong></dd></div>
            <div><dt>{t.expert}</dt><dd><strong>{r.bad ? t.isBad : t.isGood}.</strong> {r.why[locale]}</dd></div>
          </dl>
        </article>
      ))}
    </div>
  );
}

/** The exam, one mark per reply: a dot when the judge is right, a cross when it isn't. */
function Dots({ j, n, t }: { j: Judge; n: number; t: Tx }) {
  const group = (bad: boolean) => {
    const cases = EXAM.filter((c) => c.bad === bad), upTo = Math.floor((n / EXAM.length) * cases.length);
    const done = cases.slice(0, upTo).map((c) => judge(c, j).bad === c.bad), hit = done.filter(Boolean).length;
    const r = { caught: hit, bads: cases.length, passed: hit, goods: cases.length } as Report;
    return (
      <div>
        <p className={s.count}>{bad ? t.bads(r) : t.goods(r)} <small>{bad ? "TPR" : "TNR"}{upTo === cases.length ? ` ${pct(hit / cases.length)}%` : ""}</small></p>
        <div className={s.dots} aria-hidden>{cases.map((_, k) => <i key={k} data-r={k < upTo ? (done[k] ? "ok" : "ko") : undefined} />)}</div>
      </div>
    );
  };
  return <div className={s.groups}>{group(true)}{group(false)}</div>;
}
