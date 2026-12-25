// "Step by step": a concept told from zero, one small idea at a time, each with something to look at
// or try (docs/AUTHORING.md, "The lesson"). The text is static; only the widgets ship JavaScript.
import type { Cell, LessonStep, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { md } from "@/lib/markdown";
import { CodeBlock } from "../CodeBlock";
import { Markdown } from "../Markdown";
import { Frames, Spans } from "./Frames";
import { Ask, Growth, Hunt, Pair, Slide } from "./Games";
import { Chances, Desk, Look, MeaningMap, Merge, Order, Parts, Pick, Recall } from "./Models";
import { Clock, Odds, Plugs, Quest, Sort, Talk, Vote } from "./Agents";
import { Checks, Cutoff, Luck, Slices, Tries } from "./Quality";
import { Bill, Live, Stall, Trace, Versus, Waits } from "./Production";
import { Copies, Legs, Mask, Mixed, Sneak } from "./Security";
import { Factory, Folder, Gap, Photo, Strips, Think } from "./Adapt";
import { Fit, Napkin } from "./Design";
import { Hops, Match, Notes, Ranks, Replica, Web, Zones } from "./Find";
import { Bridge, Crash, Crew, Notebook, Replan, Rounds, Screen, Table } from "./Team";
import { Binder, Guess, Ledger, Load, Picture, Quota, Resend, Ride, Rulers, Rush, Seating, Triage } from "./Serve";
import { Cut, Filter, Page, Rerank, Search, Verify } from "./Rag";
import { Captains, Cats, Coins, Contacts, Dress, Journey, Maze, Shelfful, Stairs } from "./Puzzles";
import { Badges, Cipher, Filing, Lamps, Mailbox, Nearby, Pen, Rollout, Rumor, Stocked, Tunnel, Upload, Watches } from "./Blocks";
import { Allowance, Checkup, Cross, Door, Hold, Kiosk, Lanes, Panels, Presses, Rail, Redials, Refill, Rewind, Tank, Tray } from "./Steady";
import { Closet, Council, Doors, Doorway, Drawers, Errand, Heirs, Mirrors, Offices, Round, Statement, Tabs, Unwind } from "./Stores";
import { AsOf, Bake, Counter, Dials, Feed, Labels, Pipes, Shift, Twins, Upkeep } from "./Ops";
import { Boost, Clues, Curve, Develop, Downhill, Duel, Fences, Nights, Party, Shelf, Stalls, Stencil, Umbrella } from "./Learn";
import { Gate, Highlight, Inspect, League, Pages, Peek, Sift, Streak, Tally, Tune } from "./Trust";
import s from "./lesson.module.css";

export function Lesson({ steps, locale }: { steps: LessonStep[]; locale: Locale }) {
  return (
    <ol className={s.steps}>
      {steps.map((x, i) => (
        <li key={i}>
          <h3>{t(x.title, locale)}</h3>
          <Markdown src={t(x.body, locale)} locale={locale} className={s.body} />
          {x.show && <Show show={x.show} locale={locale} />}
          {x.ask && <Ask q={md(t(x.ask.q, locale), locale, true)} options={x.ask.options.map((o) => t(o, locale))} answer={x.ask.answer} why={md(t(x.ask.why, locale), locale, true)} locale={locale} />}
        </li>
      ))}
    </ol>
  );
}

function Show({ show, locale }: { show: NonNullable<LessonStep["show"]>; locale: Locale }) {
  const say = <X extends { note: { en: string; es: string } }>(x: X) => ({ ...x, note: t(x.note, locale) });
  const named = <X extends { label: { en: string; es: string } }>(x: X) => ({ ...x, label: t(x.label, locale) });
  const cell = <C extends Cell>(x: C) => (typeof x === "object" && x !== null ? t(x, locale) : x) as Exclude<C, object> | string;
  switch (show.kind) {
    case "slide": return <Slide values={show.values} size={show.size} locale={locale} />;
    case "hunt": return <Hunt values={show.values} target={show.target} locale={locale} />;
    case "pair": return <Pair values={show.values} target={show.target} locale={locale} />;
    case "growth": return <Growth sizes={show.sizes} locale={locale} />;
    case "frames": return <Frames shape={show.shape} values={show.values.map(cell)} tray={show.tray && t(show.tray, locale)} frames={show.frames.map((f) => ({ ...say(f), values: f.values?.map(cell), items: f.items?.map(cell) }))} locale={locale} />;
    case "spans": return <Spans max={show.max} frames={show.frames.map(say)} locale={locale} />;
    case "merge": return <Merge words={show.words} locale={locale} />;
    case "map": return <MeaningMap points={show.points.map(named)} near={show.near} locale={locale} />;
    case "look": return <Look words={show.words.map((w) => t(w, locale))} rows={show.rows.map(say)} locale={locale} />;
    case "desk": return <Desk size={show.size} fixed={show.fixed.map(named)} turn={named(show.turn)} summary={show.summary} locale={locale} />;
    case "chances": return <Chances text={t(show.text, locale)} words={show.words.map((w) => t(w, locale))} scores={show.scores} by={show.by} options={show.options} locale={locale} />;
    case "parts": return <Parts names={show.names?.map((x) => t(x, locale))} start={t(show.start, locale)} parts={show.parts.map((p) => ({ ...named(p), adds: t(p.adds, locale) }))} out={show.out.map((o) => ({ part: o.part, off: t(o.off, locale), on: o.on && t(o.on, locale) }))} done={t(show.done, locale)} locale={locale} />;
    case "order": return <Order blocks={show.blocks.map(named)} locale={locale} />;
    case "recall": return <Recall words={show.words.map((w) => t(w, locale))} decoys={show.decoys.map((w) => t(w, locale))} locale={locale} />;
    case "search": return <Search docs={show.docs.map((d) => t(d, locale))} queries={show.queries.map((q) => ({ ...q, text: t(q.text, locale) }))} by={show.by} locale={locale} />;
    case "rerank": return <Rerank q={t(show.q, locale)} docs={show.docs.map((d) => ({ ...d, text: t(d.text, locale) }))} want={show.want} keep={show.keep} pools={show.pools} locale={locale} />;
    case "cut": return <Cut topics={show.topics.map((x) => t(x, locale))} lines={show.lines.map((l) => ({ ...l, text: t(l.text, locale) }))} locale={locale} />;
    case "page": return <Page head={t(show.head, locale)} left={show.left.map((x) => t(x, locale))} right={show.right.map((x) => t(x, locale))} foot={t(show.foot, locale)} locale={locale} />;
    case "filter": return <Filter people={show.people.map(named)} docs={show.docs.map((d) => t(d, locale))} keep={show.keep} locale={locale} />;
    case "verify": return <Verify sources={show.sources.map((x) => ({ ...x, text: t(x.text, locale) }))} claims={show.claims.map((c) => ({ ...c, text: t(c.text, locale), quote: t(c.quote, locale) }))} locale={locale} />;
    case "quest": return <Quest goal={t(show.goal, locale)} actions={show.actions.map((a) => ({ ...named(a), got: t(a.got, locale), early: a.early && t(a.early, locale) }))} end={show.end} done={t(show.done, locale)} locale={locale} />;
    case "talk": return <Talk people={show.people.map((p) => t(p, locale))} runs={show.runs.map((r) => ({ ...say(r), label: r.label && t(r.label, locale), lines: r.lines.map((l) => ({ ...l, text: t(l.text, locale) })) }))} locale={locale} />;
    case "sort": return <Sort q={t(show.q, locale)} bins={show.bins.map((b) => t(b, locale))} items={show.items.map((x) => ({ bin: x.bin, text: t(x.text, locale), why: t(x.why, locale) }))} count={show.count} locale={locale} />;
    case "slices": return <Slices versions={show.versions.map((v) => t(v, locale))} groups={show.groups.map(named)} locale={locale} />;
    case "checks": return <Checks q={t(show.q, locale)} cases={show.cases.map((c) => ({ ...c, text: t(c.text, locale) }))} checks={show.checks.map((c) => named(say(c)))} locale={locale} />;
    case "cutoff": return <Cutoff what={t(show.what, locale)} items={show.items.map((x) => ({ ...x, text: t(x.text, locale) }))} cuts={show.cuts} names={show.names} locale={locale} />;
    case "luck": return <Luck rate={show.rate} sizes={show.sizes} locale={locale} />;
    case "tries": return <Tries rates={show.rates} tries={show.tries} locale={locale} />;
    case "live": return <Live answer={t(show.answer, locale)} options={show.options.map((o) => named(say(o)))} locale={locale} />;
    case "waits": return <Waits waits={show.waits} locale={locale} />;
    case "stall": return <Stall people={show.people.map((p) => t(p, locale))} long={t(show.long, locale)} gap={show.gap} read={show.read} pieces={show.pieces} locale={locale} />;
    case "bill": return <Bill parts={show.parts.map(named)} price={show.price} times={show.times} saves={show.saves.map((x) => named(say(x)))} locale={locale} />;
    case "versus": return <Versus q={t(show.q, locale)} amounts={show.amounts.map((x) => t(x, locale))} options={show.options.map(named)} locale={locale} />;
    case "trace": return <Trace q={t(show.q, locale)} spans={show.spans.map((x) => ({ ...named(x), saw: t(x.saw, locale) }))} guilty={show.guilty} why={t(show.why, locale)} locale={locale} />;
    case "mixed": return <Mixed pieces={show.pieces.map((x) => ({ who: t(x.who, locale), text: t(x.text, locale) }))} locale={locale} />;
    case "legs": return <Legs tools={show.tools.map(named)} locale={locale} />;
    case "sneak": return <Sneak ask={t(show.ask, locale)} word={t(show.word, locale)} story={t(show.story, locale)} reply={t(show.reply, locale)} locale={locale} />;
    case "mask": return <Mask parts={show.parts.map((x) => ({ ...x, text: t(x.text, locale) }))} reply={t(show.reply, locale)} locale={locale} />;
    case "copies": return <Copies places={show.places.map((x) => ({ ...named(x), found: t(x.found, locale) }))} locale={locale} />;
    case "napkin": return <Napkin lines={show.lines.map((x) => ({ ...named(x), gives: x.gives && t(x.gives, locale), options: x.options.map((o) => ({ n: o.n, text: cell(o.text) as string })) }))} up={show.up} says={show.says.map((x) => ({ from: x.from, text: t(x.text, locale) }))} locale={locale} />;
    case "fit": return <Fit options={show.options.map(named)} quality={show.quality} wait={show.wait} locale={locale} />;
    case "think": return <Think tasks={show.tasks.map((x) => ({ label: t(x.label, locale), q: t(x.q, locale), quick: t(x.quick, locale), notes: x.notes.map((y) => t(y, locale)), end: t(x.end, locale), right: t(x.right, locale) }))} room={show.room} each={show.each} locale={locale} />;
    case "photo": return <Photo prints={show.prints.map((x) => ({ text: t(x.text, locale), scale: x.scale }))} locale={locale} />;
    case "gap": return <Gap before={t(show.before, locale)} after={t(show.after, locale)} options={show.options.map((x) => t(x, locale))} answer={show.answer} why={t(show.why, locale)} locale={locale} />;
    case "folder": return <Folder ask={t(show.ask, locale)} before={t(show.before, locale)} habits={show.habits.map((x) => ({ line: t(x.line, locale), bad: x.bad }))} examples={show.examples.map((x) => ({ text: t(x.text, locale), has: x.has }))} locale={locale} />;
    case "strips": return <Strips size={show.size} locale={locale} />;
    case "factory": return <Factory ideas={show.ideas.map((x) => t(x, locale))} who={show.who.map((x) => t(x, locale))} how={show.how.map((x) => t(x, locale))} batch={show.batch} locale={locale} />;
    case "notes": return <Notes q={t(show.q, locale)} want={show.want} pieces={show.pieces.map((x) => ({ text: t(x.text, locale), title: t(x.title, locale), note: t(x.note, locale) }))} locale={locale} />;
    case "hops": return <Hops points={show.points} links={show.links} start={show.start} star={show.star} keeps={show.keeps} locale={locale} />;
    case "zones": return <Zones points={show.points} centers={show.centers} star={show.star} opens={show.opens} locale={locale} />;
    case "ranks": return <Ranks questions={show.questions.map((x) => ({ ...x, text: t(x.text, locale) }))} reads={show.reads} locale={locale} />;
    case "web": return <Web q={t(show.q, locale)} names={show.names.map(named)} docs={show.docs.map((x) => ({ ...x, text: t(x.text, locale) }))} from={show.from} to={show.to} answer={t(show.answer, locale)} locale={locale} />;
    case "match": return <Match words={show.words.map((x) => t(x, locale))} texts={show.texts.map((x) => ({ ...named(x), words: x.words.map((y) => t(y, locale)) }))} locale={locale} />;
    case "replica": return <Replica pages={show.pages.map((x) => ({ ...x, name: t(x.name, locale), was: t(x.was, locale), now: x.now && t(x.now, locale) }))} locale={locale} />;
    case "table": return <Table room={show.room} papers={show.papers.map(named)} jobs={show.jobs.map((x) => ({ ...x, text: t(x.text, locale) }))} locale={locale} />;
    case "crew": return <Crew tasks={show.tasks.map((x) => t(x, locale))} jobs={show.jobs.map(named)} fixed={show.fixed} locale={locale} />;
    case "rounds": return <Rounds task={t(show.task, locale)} rules={show.rules.map((x) => ({ label: t(x.label, locale), max: x.max, has: x.has && t(x.has, locale), not: x.not && t(x.not, locale) }))} ways={show.ways.map((x) => ({ label: t(x.label, locale), drafts: x.drafts.map((y) => ({ text: t(y.text, locale), note: t(y.note, locale) })) }))} locale={locale} />;
    case "replan": return <Replan steps={show.steps.map((x) => t(x, locale))} breaks={show.breaks} news={t(show.news, locale)} rest={show.rest.map((x) => t(x, locale))} locale={locale} />;
    case "notebook": return <Notebook says={show.says.map((x) => ({ when: t(x.when, locale), text: t(x.text, locale), about: x.about, note: x.note && t(x.note, locale) }))} ask={t(show.ask, locale)} about={show.about} locale={locale} />;
    case "bridge": return <Bridge locale={locale} />;
    case "crash": return <Crash steps={show.steps.map(named)} locale={locale} />;
    case "screen": return <Screen goal={t(show.goal, locale)} shots={show.shots.map((x) => ({ ...x, items: x.items.map(named) }))} done={t(show.done, locale)} locale={locale} />;
    case "maze": return <Maze rows={show.rows} locale={locale} />;
    case "dress": return <Dress things={show.things.map((x) => ({ ...x, label: x.label[locale] }))} twist={{ ...show.twist, label: show.twist.label[locale] }} locale={locale} />;
    case "captains": return <Captains people={show.people} joins={show.joins} locale={locale} />;
    case "journey": return <Journey places={show.places.map((x) => ({ ...x, label: x.label[locale] }))} roads={show.roads} from={show.from} to={show.to} locale={locale} />;
    case "stairs": return <Stairs steps={show.steps} locale={locale} />;
    case "coins": return <Coins sets={show.sets.map((x) => ({ ...x, label: x.label[locale] }))} amount={show.amount} locale={locale} />;
    case "cats": return <Cats size={show.size} locale={locale} />;
    case "contacts": return <Contacts names={show.names} locale={locale} />;
    case "shelfful": return <Shelfful books={show.books.map((x) => x[locale])} room={show.room} most={show.most} locale={locale} />;
    case "stock": return <Stocked cities={show.cities.map((x) => x[locale])} days={show.days} most={show.most} locale={locale} />;
    case "upload": return <Upload size={show.size} part={show.part} mb={show.mb} locale={locale} />;
    case "filing": return <Filing papers={show.papers} tray={show.tray} locale={locale} />;
    case "lamps": return <Lamps size={show.size} guests={show.guests} people={show.people} locale={locale} />;
    case "watches": return <Watches people={show.people} messages={show.messages.map((x) => ({ ...x, text: x.text[locale] }))} fast={show.fast} hour={show.hour} locale={locale} />;
    case "rumor": return <Rumor sizes={show.sizes} tells={show.tells} locale={locale} />;
    case "pen": return <Pen people={show.people} lent={show.lent} naps={show.naps} first={show.first} writes={show.writes} locale={locale} />;
    case "tunnel": return <Tunnel real={show.real} late={show.late} waits={show.waits} hour={show.hour} locale={locale} />;
    case "mailbox": return <Mailbox parcels={show.parcels} every={show.every} minutes={show.minutes} locale={locale} />;
    case "nearby": return <Nearby places={show.places} spots={show.spots.map((x) => ({ ...x, label: x.label[locale] }))} size={show.size} cell={show.cell} metres={show.metres} locale={locale} />;
    case "badges": return <Badges people={show.people.map((x) => ({ ...x, label: x.label[locale] }))} doors={show.doors.map((x) => x[locale])} locale={locale} />;
    case "cipher": return <Cipher text={show.text[locale]} most={show.most} locale={locale} />;
    case "rollout": return <Rollout people={show.people} steps={show.steps} usual={show.usual} recipes={show.recipes.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "tray": return <Tray items={show.items.map((x) => x[locale])} orders={show.orders} room={show.room} near={show.near} far={show.far} locale={locale} />;
    case "rail": return <Rail orders={show.orders.map((x) => x[locale])} people={show.people.map((x) => x[locale])} locale={locale} />;
    case "presses": return <Presses who={show.who} amount={show.amount} lost={show.lost} locale={locale} />;
    case "redial": return <Redials people={show.people} can={show.can} minutes={show.minutes} locale={locale} />;
    case "refill": return <Refill room={show.room} per={show.per} games={show.games.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "door": return <Door can={show.can} come={show.come} patience={show.patience} room={show.room} turns={show.turns} each={show.each} locale={locale} />;
    case "lanes": return <Lanes carts={show.carts} lanes={show.lanes} best={show.best} locale={locale} />;
    case "allowance": return <Allowance minutes={show.minutes} quiet={show.quiet} weeks={show.weeks.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "rewind": return <Rewind ways={show.ways.map((x) => ({ ...x, label: x.label[locale], note: x.note[locale] }))} hours={show.hours} locale={locale} />;
    case "cross": return <Cross q={[show.q[0][locale], show.q[1][locale]]} a={show.a.map((x) => x[locale])} b={show.b.map((x) => x[locale])} cells={show.cells.map((r) => r.map((c) => ({ rows: c.rows.map((x) => ({ ...x, label: x.label[locale], value: typeof x.value === "string" ? x.value : x.value[locale] })), note: c.note[locale] })))} locale={locale} />;
    case "panels": return <Panels hours={show.hours} parts={show.parts.map((x) => ({ ...x, label: x.label[locale] }))} notes={show.notes.map((x) => ({ ...x, text: x.text[locale] }))} says={show.says.map((x) => x[locale])} why={show.why[locale]} locale={locale} />;
    case "tank": return <Tank flats={show.flats.map((x) => ({ ...x, label: x.label[locale] }))} room={show.room} big={{ ...show.big, label: show.big.label[locale] }} costs={show.costs} locale={locale} />;
    case "hold": return <Hold cut={show.cut} every={show.every} orders={show.orders.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "checkup": return <Checkup stations={show.stations.map((x) => ({ ...x, label: x.label[locale] }))} guilty={show.guilty} why={show.why[locale]} locale={locale} />;
    case "kiosk": return <Kiosk stalls={show.stalls} people={show.people} locale={locale} />;
    case "offices": return <Offices people={show.people} cut={show.cut} locale={locale} />;
    case "mirrors": return <Mirrors lags={show.lags} times={show.times} locale={locale} />;
    case "heirs": return <Heirs names={show.names.map((x) => x[locale])} behind={show.behind} each={show.each} most={show.most} locale={locale} />;
    case "drawers": return <Drawers who={show.who.map((x) => x[locale])} days={show.days.map((x) => x[locale])} orders={show.orders} locale={locale} />;
    case "round": return <Round guests={show.guests} waiters={show.waiters} extra={show.extra} locale={locale} />;
    case "council": return <Council names={show.names.map((x) => x[locale])} sizes={show.sizes} locale={locale} />;
    case "closet": return <Closet coats={show.coats.map((x) => ({ no: x.no, is: x.tags.map((y) => y.en), tags: x.tags.map((y) => y[locale]) }))} asks={show.asks.map((x) => ({ ...x, text: x.text[locale] }))} locale={locale} />;
    case "tabs": return <Tabs pages={show.pages} rows={show.rows} asks={show.asks.map((x) => ({ ...x, text: x.text[locale] }))} locale={locale} />;
    case "statement": return <Statement moves={show.moves.map((x) => ({ ...x, day: x.day[locale], text: x.text[locale] }))} asks={show.asks.map((x) => ({ ...x, text: x.text[locale], says: x.says[locale] }))} locale={locale} />;
    case "unwind": return <Unwind steps={show.steps.map((x) => ({ ...x, label: x.label[locale], undo: x.undo[locale] }))} reason={show.reason[locale]} fee={show.fee} locale={locale} />;
    case "errand": return <Errand each={show.each} whole={show.whole} says={show.says} real={show.real} locale={locale} />;
    case "doors": return <Doors people={show.people.map((x) => x[locale])} rows={show.rows.map((x) => ({ ...x, text: x.text[locale] }))} screens={show.screens.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "doorway": return <Doorway slow={show.slow} from={show.from} work={show.work} limit={show.limit} gap={show.gap} end={show.end} locale={locale} />;
    case "upkeep": return <Upkeep top={show.top} falls={show.falls} locale={locale} />;
    case "asof": return <AsOf writes={show.writes} asks={show.asks} end={show.end} locale={locale} />;
    case "twins": return <Twins rows={show.rows} clues={show.clues.map((x) => ({ ...x, label: x.label[locale] }))} why={show.why[locale]} locale={locale} />;
    case "shift": return <Shift groups={show.groups.map((x) => x[locale])} before={show.before} weeks={show.weeks} locale={locale} />;
    case "labels": return <Labels labels={show.labels.map((x) => x[locale])} room={show.room} asks={show.asks.map((x) => ({ ...x, text: x.text[locale], yes: x.yes[locale], no: x.no[locale] }))} locale={locale} />;
    case "bake": return <Bake sugar={show.sugar.map((x) => x[locale])} time={show.time.map((x) => x[locale])} marks={show.marks} other={show.other} tries={show.tries} locale={locale} />;
    case "dials": return <Dials dials={show.dials.map((x) => x[locale])} room={show.room} cases={show.cases.map((x) => ({ ...x, text: x.text[locale] }))} end={show.end} locale={locale} />;
    case "counter": return <Counter items={show.items.map((x) => ({ ...x, label: x.label[locale], ways: x.ways.map((w) => ({ ...w, note: w.note[locale] })) }))} locale={locale} />;
    case "feed": return <Feed topics={show.topics.map((x) => ({ ...x, label: x.label[locale] }))} rounds={show.rounds} locale={locale} />;
    case "pipes": return <Pipes nodes={show.nodes.map((x) => ({ ...x, label: x.label[locale] }))} mud={show.mud} filters={show.filters.map((x) => ({ ...x, label: x.label[locale], note: x.note[locale] }))} locale={locale} />;
    case "curve": return <Curve known={show.known} fresh={show.fresh} bends={show.bends} locale={locale} />;
    case "downhill": return <Downhill start={show.start} strides={show.strides} locale={locale} />;
    case "nights": return <Nights practice={show.practice} exam={show.exam} locale={locale} />;
    case "fences": return <Fences sheep={show.sheep} others={show.others} fences={show.fences} locale={locale} />;
    case "boost": return <Boost rows={show.rows.map((x) => ({ ...x, label: x.label[locale] }))} questions={show.questions.map((x) => x[locale])} rate={show.rate} enough={show.enough} locale={locale} />;
    case "clues": return <Clues base={show.base} clues={show.clues.map((x) => ({ ...x, label: x.label[locale], note: x.note[locale] }))} locale={locale} />;
    case "umbrella": return <Umbrella days={show.days} wets={show.wets.map((x) => ({ ...x, label: x.label[locale] }))} locale={locale} />;
    case "duel": return <Duel items={show.items.map((x) => x[locale])} locale={locale} />;
    case "shelf": return <Shelf items={show.items.map((x) => ({ ...x, label: x.label[locale] }))} seen={show.seen} locale={locale} />;
    case "stalls": return <Stalls names={show.names.map((x) => x[locale])} rates={show.rates} visits={show.visits} seed={show.seed} locale={locale} />;
    case "stencil": return <Stencil drawing={show.drawing} stencils={show.stencils.map((x) => ({ ...x, label: x.label[locale], note: x.note[locale] }))} locale={locale} />;
    case "party": return <Party pairs={show.pairs.map((x) => ({ ...x, text: x.text[locale] }))} start={show.start} asks={show.asks.map((x) => ({ ...x, text: x.text[locale] }))} rounds={show.rounds} locale={locale} />;
    case "develop": return <Develop drawings={show.drawings.map((x) => ({ ...x, label: x.label[locale] }))} steps={show.steps} seeds={show.seeds} locale={locale} />;
    case "inspect": return <Inspect people={show.people} first={show.first.map((x) => ({ ...x, text: x.text[locale] }))} rule={show.rule[locale]} then={show.then.map((x) => ({ ...x, text: x.text[locale] }))} locale={locale} />;
    case "highlight": return <Highlight notes={show.notes.map((x) => x[locale])} claims={show.claims.map((x) => ({ text: x.text[locale], line: x.line, twist: x.twist?.[locale] }))} locale={locale} />;
    case "streak": return <Streak tries={show.tries} looks={show.looks} locale={locale} />;
    case "peek": return <Peek seed={show.seed} from={show.from} days={show.days} margin={show.margin} cafes={show.cafes} locale={locale} />;
    case "league": return <League people={show.people} tests={show.tests.map((x) => ({ label: x.label[locale], note: x.note[locale] }))} locale={locale} />;
    case "gate": return <Gate groups={show.groups.map((x) => x[locale])} before={show.before} changes={show.changes.map(named)} slacks={show.slacks} locale={locale} />;
    case "pages": return <Pages sheets={show.sheets.map((x) => x[locale])} trouble={show.trouble[locale]} lost={show.lost[locale]} back={show.back[locale]} locale={locale} />;
    case "tally": return <Tally cases={show.cases.map((x) => ({ ...x, label: x.label[locale], note: x.note[locale] }))} locale={locale} />;
    case "tune": return <Tune rows={show.rows.map((x) => x[locale])} cols={show.cols.map((x) => x[locale])} mine={show.mine} others={show.others} tries={show.tries} locale={locale} />;
    case "sift": return <Sift n={show.n} bad={show.bad} catches={show.catches} clears={show.clears} locale={locale} />;
    case "load": return <Load card={show.card} aside={show.aside} cards={show.cards} models={show.models.map(named)} each={show.each.map(named)} want={show.want} locale={locale} />;
    case "ride": return <Ride seats={show.seats} jobs={show.jobs.map(named)} locale={locale} />;
    case "seating": return <Seating room={show.room} big={show.big} small={show.small} groups={show.groups} locale={locale} />;
    case "ledger": return <Ledger rows={show.rows} piece={show.piece} locale={locale} />;
    case "picture": return <Picture bits={show.bits} locale={locale} />;
    case "rulers": return <Rulers values={show.values} group={show.group} bits={show.bits} locale={locale} />;
    case "guess": return <Guess words={show.words.map((x) => t(x, locale))} wrong={show.wrong.map((x) => ({ at: x.at, says: t(x.says, locale) }))} sizes={show.sizes} locale={locale} />;
    case "rush": return <Rush morning={show.morning} warms={show.warms} watch={show.watch} locale={locale} />;
    case "resend": return <Resend items={show.items} locale={locale} />;
    case "triage": return <Triage cases={show.cases.map((x) => ({ ...x, text: t(x.text, locale) }))} small={show.small} doors={show.doors} locale={locale} />;
    case "binder": return <Binder saved={t(show.saved, locale)} answer={t(show.answer, locale)} asks={show.asks.map((x) => ({ ...x, text: t(x.text, locale) }))} cuts={show.cuts} locale={locale} />;
    case "quota": return <Quota room={show.room} teams={show.teams.map(named)} calls={show.calls} tokens={show.tokens} locale={locale} />;
    case "odds": return <Odds rates={show.rates} steps={show.steps} again={show.again} locale={locale} />;
    case "clock": return <Clock tasks={show.tasks.map(named)} unit={show.unit} limit={show.limit} locale={locale} />;
    case "vote": return <Vote voters={show.voters.map((v) => t(v, locale))} cases={show.cases.map((c) => ({ ...c, text: t(c.text, locale) }))} locale={locale} />;
    case "plugs": return <Plugs apps={show.apps.map((x) => t(x, locale))} systems={show.systems.map((x) => t(x, locale))} sizes={show.sizes} locale={locale} />;
    case "pick": return <Pick q={t(show.q, locale)} out={show.out && t(show.out, locale)} options={show.options.map((o) => ({ ...named(say(o)), text: o.text && t(o.text, locale), rows: o.rows?.map((r) => ({ ...named(r), value: cell(r.value) })) }))} locale={locale} />;
    case "code": return <CodeBlock code={show.source} lang={show.lang} title={t(show.title, locale)} copyLabel={locale === "es" ? "Copiar" : "Copy"} copiedLabel={locale === "es" ? "Copiado" : "Copied"} />;
  }
}
