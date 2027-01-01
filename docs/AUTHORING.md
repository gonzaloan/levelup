# Authoring a concept

One concept = one JSON file at `content/concepts/<domain>/<id>.json`.
The reference example is `content/concepts/rag/reranking.json` — **read it first and match its
density and tone.** The list of every concept id lives in `content/domains.json`.

The reader is a senior engineer preparing to be (or interview as) a **Staff/Principal AI
Architect**. They will use this page two ways: to *learn* a concept in five minutes, and as a
*cheatsheet* minutes before or during an interview. Every field must serve one of those.

## The bar

- **Simple first.** The first sentence of `explain` defines the thing in plain words. No throat
  clearing, no history lesson, no "In today's world".
- **Concrete.** Real numbers, real tools, real failure stories. "Faster" is banned; "~3× faster
  at batch 32" is the bar. If you are not confident in a figure, leave it out or mark it `~`.
- **Short.** Respect the word limits below. A cheatsheet that needs scrolling has failed.
- **Correct.** You are writing for someone who will repeat it to an interviewer. Prefer the
  well-known published figure (paper, official docs) over a guess. Never invent a statistic,
  benchmark result, paper title or URL.
- **Opinionated.** Say what you'd actually do and when. Staff engineers are paid for judgment.

## Plain language (2026-12-13)

The owner found the texts hard to follow. Every visible text is written so a tired reader gets it
on the first read:

- **Problem first.** Before *how*, say *what goes wrong without it*.
- **One idea per sentence**, everyday words. No unexplained jargon: the first time a term appears,
  explain it in a few plain words, `token (a word piece)`, `batch (requests served together)`.
- **Key points tell a short story**, each opening with a bold label: **The problem** → **The
  trick/idea** → **How** → **The gain** (the number) → **When not**. Labels may vary; the order holds.
- **`example` is a scene, not a paragraph**: **Situation** → **What they do** → **Result** →
  **Watch out**, one short paragraph each, with the concept's real numbers.
- **`tldr`** says what it does and why it matters, with no term the reader must look up.
- Gold: `content/concepts/inference/speculative-decoding.json`.

## The lesson (2026-12-24)

The owner opened a concept and met a diagram with no context. A concept is now told from zero, like
a good course: one small idea at a time, each one resting on the one before, with something to try.
`lesson` is that story; the page opens with it, then "In short" (`keyPoints`), then the diagram.
Gold: `content/concepts/coding/sliding-window.json`. Every concept has one: the validator asks for it.

- **3–8 steps, one idea each.** A concrete case from daily life → do it by hand → what hurts → the
  trick → the same thing in code or in a real system → a harder case → when it doesn't work.
- **Do first, name later.** The reader moves the frame, *then* reads "that frame is the window".
- **Words you'd use out loud.** Short sentences. No symbol, acronym or O(…) before the sentence that
  explains it. If a word needs a dictionary, use another one.
- **Something to try in most steps**, at most one `show` and one `ask` each. Games: `slide` (move a
  fixed window and see its sum), `hunt` (sorted cards face down), `pair` (two ends that must add up),
  `growth` (how long each cost takes). `frames`: a prepared run, one move and one sentence at a time,
  over a row, a `chain`, a `tree` or `chips` (words), with a named `tray` for what is being remembered (a stack, a
  queue, what was seen). `spans`: the same with ranges on a timeline. `code`: ≤ 14 lines, short
  comments that fit a phone, only what was just done by hand. `ask`: one question, 2–4 options.
- **Don't show the answer to the page's own "Code it" problem** when another example teaches the same.
- **About models:** `merge` (be the tokenizer), `map` (what lands close), `look` (where a word looks),
  `desk` (fill the context window), `chances` (temperature, top-p, draw ten times), and `pick` (choose
  an option, see bars or what a model would answer), `parts` (add pieces to a prompt, each fixes a line
  of the answer), `order` (move blocks so the start can be reused), `recall` (a memory test on the
  reader). Say in the text which numbers and answers are toys.
- **About searching documents:** `search` (a real word search over 3–6 texts, a toy search by meaning, or
  both merged with RRF; `want` is the text that answers), `rerank` (how many a careful reader checks), `cut`
  (split a manual, one topic per piece), `page` (what comes out of two columns), `filter` (who is asking,
  and dropping before or after), `verify` (leave or remove each claim of an answer). In a `pick`, `out`
  names the result box when it isn't a model's answer.
- **About agents:** `quest` (the reader is the agent: actions that need earlier results), `talk` (a conversation
  line by line; `people` in order, the model or agent third, which is the one highlighted), `sort` (requests into
  2–5 places), `odds` (100 runs when every step can fail, with an optional check), `clock` (one after another, at
  once, or with a limit that cuts one), `vote` (one is enough, most or all of them), `plugs` (a connector per pair or shared).
- **About measuring quality:** `slices` (two versions, all together or by group: the total must go up while a group goes
  down), `checks` (the same answers under 2–4 checks: `stops` lists the ones each check stops), `cutoff` (items with
  points; the reader moves the cut and sees precision and recall), `luck` (measure the same thing again and again),
  `tries` (one good try is enough, or all of them). `sort` with `count` ends with how many went to each place.
- **About running a model for real:** `live` (ask and wait in real time: another first wait, another pace, or all at the end),
  `waits` (20 people, and what the average, p50 or p95 leaves out), `stall` (a long text freezes the others, or is read
  in pieces), `bill` (a monthly bill and the savings to switch on), `versus` (two ways to pay: the first starts cheaper
  and ends more expensive), `trace` (open each step of something that went wrong and say which one it was).
- **About security:** `mixed` (who said what, and the same thing as the model reads it: one text), `legs` (connect tools
  until the three legs of a data theft are there: 0 private data, 1 strangers' text, 2 a way out), `sneak` (a real word
  filter to get past, on the way in or out; keep the secret harmless), `mask` (cover personal data, then look as the
  model, the log and the person; `as` names the ticket), `copies` (someone asked to be deleted: the first place is done,
  the others aren't).
- **About the whole picture:** `napkin` (rough math line by line: the first line is a number, the others multiply or
  divide it; `says` comments on where it ends), `fit` (set the least you accept in quality and wait; the cheapest that
  passes wins). `parts` takes `names` when it isn't about a prompt.
- **About choosing and adapting a model:** `think` (how many lines of notes it may write before answering: none, too few,
  enough), `photo` (a receipt drawn dot by dot: shrink it and see what can still be read), `gap` (guess a word with only
  what comes before, then with both sides), `folder` (choose the examples it studies; it copies what most of them do),
  `strips` (two strips of switches that change a whole table), `factory` (ask for more and more examples: how many are
  really different).
- **About searching in depth:** `notes` (stick a note on each loose piece; the points are real BM25), `hops` (walk a map of
  neighbours toward the star, remembering one place or several: `keeps`), `zones` (open the nearest zones, and what is left
  behind a border), `ranks` (move the right page up and down; three grades: found, read, how high), `web` (read documents
  until the names are joined; none of them says the answer), `match` (word by word against one point for the whole text;
  `close` is made up, say so), `replica` (originals and their copy: redo nothing, everything, what changed, or also what
  was deleted). Walks, zones and joins are worked out in `src/lib/lesson-sims.ts`: never write a result by hand.
- **About bigger agents:** `table` (a small table: put on it only what each step needs; everything together must not fit),
  `crew` (jobs of several sizes, shared out by a fixed list or after reading them), `rounds` (a writer and an editor; the
  rules are `max`, `has` or `not`, and each draft is really checked), `replan` (a plan that breaks halfway: go on, start
  again, or change what's left), `notebook` (the same messages written down in three ways, and a question months later),
  `bridge` (half each, without seeing each other), `crash` (pull the plug whenever you like; one step pays), `screen` (press
  on a picture, on a grid of 5 × 6).
- **About serving a model:** `load` (cards with room for the model and for each person's notes; find who fits), `ride` (a
  bus against a subway: who waits for whom), `seating` (one big table each, or small ones as needed), `ledger` (add up a
  table piece by piece on a small desk; the totals must match), `picture` (the same picture with fewer shades), `rulers`
  (save numbers with one ruler for all or one per group, and see which become zero), `guess` (a helper guesses the next
  words and the boss keeps the good ones), `rush` (when to open another kitchen: the oven, the line or the clock),
  `resend` (what to send again when some come back and some don't), `triage` (who sees each case, what it costs and who is
  wrong), `binder` (where to cut "alike enough"), `quota` (one limit on calls, another on tokens). All are worked out in
  `src/lib/lesson-sims.ts`.
- **About trusting a measurement:** `inspect` (check a few rooms with no rule, compare, and do it again with one),
  `highlight` (which line of the sheet backs each sentence, or none), `streak` (try each task once, twice, eight times:
  how many never fail), `peek` (two signs that are the same one; stop on a good day and find out), `league` (the same
  people in three tests, each with another winner), `gate` (your rule at the door: the average or each group, and how much
  may be lost), `pages` (one sheet that gets erased, or a page for each change and a clip), `tally` (friends add up the
  same bill: agree, disagree, or all make the same mistake), `tune` (a few tries by hand, then the machine tries them all,
  then other people judge; exactly 3 columns), `sift` (a detector, 200 people and its false alarms).
- **About how models learn:** `curve` (which curve goes through the dots, and what happens with next week's), `downhill`
  (a valley in the fog and three strides), `nights` (study the same questions, and stop in time), `fences` (straight fences
  that only work together), `boost` (say the average and correct half of what's missing with each question), `clues` (which
  ones help, and which ones you don't have yet), `umbrella` (the same forecast, another cut for each cost), `duel` (which of
  the two, until all five are in order), `shelf` (sales against how many people saw it), `stalls` (20 lunches in three
  places), `stencil` (3 × 3 dots that slide over a drawing), `party` (photos and words that move closer), `develop` (a
  drawing out of pure noise, in one step or in ten).
- **About looking after a model:** `upkeep` (a year with a green light: only you can look at whether it's still right), `asof`
  (what the board said at minute 30), `twins` (two columns with the same average, and rows that don't match), `shift` (who
  comes in each week, with the real PSI), `labels` (what to write on a box before you need it), `bake` (the best cake, and
  then the same recipe that comes out worse), `dials` (five dials, room for three, days without knowing), `counter` (before
  opening, when they ask, or half and half), `feed` (a page that ends up looking too much like you), `pipes` (one filter,
  and how many houses get mud).
- **About data that live in several places:** `offices` (two ticket offices, and the phone goes down), `mirrors` (a message in
  three copies, seen second by second), `heirs` (a notebook that burns: how many copies did you wait for?), `drawers` (by day, by
  customer or shuffled, and then the questions), `round` (a new waiter: who changes hands), `council` (a group cut in two), `closet`
  (coats by ticket or with a catalogue), `tabs` (which indexes pay for themselves), `statement` (the balance, or every movement),
  `unwind` (a trip whose third booking fails), `errand` (one by one or all at once: it depends on the count), `doors` (a screen that
  forgot to filter), `doorway` (one person who needs the corridor empty, and everyone behind).
- **About services that keep working:** `tray` (what goes on the counter: you choose, or the last things asked for), `rail` (orders
  on a rail or in a book, with three people taking them), `presses` (a payment sent again because nobody answered), `redial` (a busy
  phone: when does everyone call back?), `refill` (an arcade card that fills up little by little), `door` (a full restaurant: say no at
  the door or not), `lanes` (carts to checkouts), `allowance` (minutes of failures left this month), `rewind` (a fire: work lost,
  hours shut), `cross` (any two questions, and what happens for each pair), `panels` (the clock, one path, the notes), `tank` (one
  neighbour fills a pool), `hold` (wait on the line, call back, or leave your number), `checkup` (busy, line, broken: who's to
  blame?), `kiosk` (a sign that only sends people to stalls that say the right word and are open).
- **About the pieces a system is made of:** `stock` (one book ordered from several cities: where are there copies?), `upload` (a long
  video from a bus: cut the network), `filing` (papers into a cabinet one by one, or a tray first), `lamps` (a guest list with no
  names: two lamps each), `watches` (a chat sorted by the time on each phone, or by a number), `rumor` (one person calls everyone, or
  everyone tells a few), `pen` (a pen lent for a while to somebody who falls asleep), `tunnel` (count when it happened or when it
  arrived, and how long to wait), `mailbox` (go down and look, or ring the bell), `nearby` (the closest pizzeria: which squares do you
  open?), `badges` (who opens which door, and what the lock looks at), `cipher` (letters moved by a key, and somebody trying them all),
  `rollout` (a new recipe for a few people first).
- **About puzzles that need a method:** `maze` (alone to the end of each corridor, or a group that splits up), `dress` (what can you
  put on now? and a rule that leaves you stuck), `captains` (teams that join: who follows whom?), `journey` (the cheapest trip on a
  priced map), `stairs` (every way up, one or two steps at a time), `coins` (give change with the fewest coins, with and without the
  5¢), `cats` (four cats that mustn't see each other), `contacts` (find a name letter by letter: the whole list or drawers),
  `shelfful` (a shelf for four books: only the order, only a list, or both).
- **About systems with AI inside that have to last:** `fridays` (dinner with one plan, two or three, tried or not), `helper` (somebody
  shops for you: a wallet, a card or a paper that says what it's for), `mise` (plates, sauces or vegetables left ready), `newCook` (the
  average mark, or dish by dish), `wheel` (what do you mend each month: a guess, or the complaints?), `sketches` (find the photo with
  rough sketches and a few real ones), `pocket` (a calculator, or a call that costs $1).
- **About keeping AI safe and fair:** `building` (at which counters do they check who you are?), `house` (break into your own house,
  mend it, paint it, try again), `jars` (one lot is bad: with notes or without), `thumbs` (a waiter learns from what you reward),
  `entrance` (an automatic door: the total, or each group), `uses` (one tool, four steps of the law), `inspector` (what can you
  show?), `crayon` (a child in your flat, with the door open or closed), `spot` (one of four signs has changed).
- **About teaching a model:** `trivia` (many friends who read little, or few who read a lot), `repairs` (eight experts, two for each
  thing), `salt` (a cook who only wants the critic's mark), `drafts` (this letter yes, that one no), `attempts` (eight tries at an
  exercise), `album` (what do you take out of the box of cards?), `piano` (ten days on one new piece), `abroad` (a guide, a course
  or a year), `flashcards` (which wrong shelf teaches the most?), `tables` (a puzzle too big for one table).
- **That design a product:** `coats` (two people give a number to each coat), `postcards` (a copy in every letterbox, or one on a
  board), `replies` (a group chat on three phones), `doorbell` (which notices ring at night?), `begins` (finish somebody's sentence),
  `film` (choose each piece of a film on a train), `taxis` (three taxis and a river), `tourists` (a list for each spot, block or
  city), `sheet` (two people change one sentence).
- **That design a service:** `scoops` (free ice creams at four stands), `doorsteps` (a street's recipes, without bothering anybody),
  `keepers` (three neighbours keep your note), `menu` (ten waiters who know it by heart), `till` (three strange things while charging
  for a cake), `courier` (money from one bank to another, and the light goes out), `jackets` (what's a jacket on a seat worth?),
  `supper` (who feeds the dog?), `scissors` (a list cut into pieces: what has to be sent?).
- **That design something that counts:** `clerks` (letters in four lines: in order, and soon), `fridge` (write down little, and notice if the
  thermometer breaks), `flyers` (a dollar for each one, without paying too much), `ballots` (three classes vote and each sends a short
  list), `lineup` (what place are you in?).
- **That design an assistant:** `keylist` (a list of keys, copied now and then: who still gets in?), `refunds` (who decides on the money?),
  `buffet` (which rule leaves food for everybody?), `whisper` (when should the friend think?), `totals` (which number is right?),
  `smudges` (which invoices do you look at?), `poll` (sum up seven opinions, one of them a prank), `library` (share out the homework),
  `phones` (eight shops, and when to hang up), `silence` (when is it my turn to speak?), `target` (paint it before shooting).
- **That design a platform or a ranking:** `reception` (who rings for the taxi?), `vacuums` (is it a fair test?), `barbers` (who knows your cut?),
  `boots` (say the size before the storeroom), `bookshop` (read once, write a card), `mixer` (what goes first?), `poster` (what it pays × how likely),
  `doubts` (sell, ask or say no), `sieves` (cheap first, people last), `learner` (practise what goes worst).
- **About leading:** `chef` (cook or teach?), `neighbours` (see them before the vote), `mechanic` (what to do goes first), `leak` (turn off the tap,
  then look), `stuck` (explain, ask or open a door), `tale` (a story in 60 seconds).
- **About deciding:** `motto` (a rule that says no), `blueprint` (who hasn't seen the plan?), `oddities` (read the note first), `tattoo` (think over what
  can't be undone), `moped` (count everything), `mess` (what you trip over, not what's ugly), `robot` (multiply the marks), `gps` (against somebody without
  it), `lemonade` (what each one costs).
- **About getting work done:** `parade` (the piece nobody's ever made goes first), `airport` (a number, and how sure you are), `faults` (what waiting
  costs ÷ how long it takes), `toys` (pay for a number and you get the number), `resume` (what's serious goes first), `jury` (write before talking).
- **About the interview itself:** `treehouse` (tell what you decided), `chilly` (ask before you buy), `camping` (what's serious, not your taste),
  `calculator` (look at what it says), `fair` (what's needed first, and stop on time), `catsitter` (each thing left out is a question).
- **About working with a customer:** `trial` (agree on the number first), `showing` (the last thing first), `books` (one owner for each thing),
  `kitchen` (your kitchen or theirs), `funnel` (mend where they leave), `bikes` (whoever's learned it teaches).
- In a row of steps (`chips`), `at` is where you are now; `mark` is red, only for something that goes wrong.
- Games show plain text: no backticks, `**` or `[[links]]` inside `show`.
- A box, a tray item or a label can be one text for both languages or `{ en, es }`.
- A new kind of `show` goes in `src/components/lesson/`, `types.ts` and the validator. The numbers a
  run shows are checked against the real algorithm in `tests/lesson.test.ts`.
- **Small numbers you can check in your head**, all different, so nobody wonders which 5 is which.
- **The diagram's caption goes above it** and says what the reader is about to see, in terms of the
  case they just did: where to start, what the arrows mean.

## Fields

| field | required | limit | notes |
|---|---|---|---|
| `id` | yes | — | kebab-case, must equal the filename and an id in `domains.json` |
| `domain` | yes | — | the domain id |
| `level` | yes | — | `core` (everyone must know), `advanced` (senior+), `staff` (Staff/Principal depth) |
| `title` | yes | ≤ 8 words | `{en, es}`. Keep standard English terms in ES when that's what engineers say |
| `aliases` | yes | 2–8 | search synonyms & acronyms, plain strings (e.g. `"RRF"`, `"HNSW"`) |
| `tldr` | yes | ≤ 35 words | the one sentence you'd say out loud in an interview |
| `lesson` | yes | 3–8 steps, body ≤ 75 words | `[{title, body, show?, ask?}]`, see "The lesson" |
| `explain` | yes | 90–230 words (EN) | markdown. What it is → how it works. Design cases may go to 420 |
| `keyPoints` | yes | 3–5 items, ≤ 20 words each (EN) | `[{en, es}]`. "How it works" in 20 seconds; the page shows these and folds `explain` |
| `diagram` | strongly encouraged | ≤ 14 nodes | `{code, caption{en,es}}`, Mermaid (rules below) |
| `code` | when it helps | ≤ 35 lines | `{lang, title{en,es}, source}`. Runnable-ish, real libraries |
| `example` | yes | 40–130 words | markdown. A concrete scenario with numbers |
| `deepDive` | no | 2–6 items, ≤ 140 words each | `[{title{en,es}, body{en,es}}]`. Mainly for design cases |
| `pros` / `cons` | yes | 2–4 each | one line each |
| `whenToUse` / `whenNotToUse` | yes | ≤ 40 words each | |
| `numbers` | yes (0 ok if truly none) | 0–5 | figures worth memorizing, one line each |
| `pitfalls` | yes | 2–4 | mistakes people actually make |
| `interview` | yes | 2–3 Q&A | answers 40–120 words, spoken first person, structured |
| `related` | yes | 2–6 | ids from `domains.json` (any domain) |
| `sources` | yes | 1–4 | `{title, url}` canonical: papers (arxiv), official docs, well-known engineering blogs |

Every learner-facing text is `{ "en": "...", "es": "..." }`. `code.source`, `diagram.code`,
`aliases`, `sources` are language-neutral.

## Markdown allowed

`**bold**`, `*italic*`, `` `code` ``, `- bullets`, `1. numbered`, `[text](url)`, and
`[[concept-id]]` to link another concept (renders with its title; must be a real id), or
`[[concept-id|words]]` when the title would break the sentence.
In `explain` of design cases you may use `### Subheadings`. No tables, no HTML, no images.

## English

US spelling (color, neighbor, practice, canceled); `tests/content.test.ts` checks it.

## Spanish

Neutral Latin-American Spanish, `tú`. Authored, not translated word-for-word: natural sentences,
correct `¿ ¡ ñ` and accents. Keep the English term where Spanish-speaking engineers use it
(*prompt, embedding, chunk, token, fine-tuning, pipeline, throughput, trade-off, cache, deploy*),
but don't calque (*"robusto"* → *"confiable/resistente"*, *"aplicar"* not *"aplicar a"* when it
means *apply for*). Same facts and numbers in both languages.

## Mermaid rules (diagrams are pre-rendered; a syntax error fails the build)

- `flowchart LR` / `flowchart TD` or `sequenceDiagram`. Nothing exotic. Use `TD` when a chain has more
  than 5 nodes: wide `LR` diagrams shrink into unreadable text on a 760px column.
- ≤ 14 nodes, labels ≤ 5 words, labels in **English** (shared by both locales).
- Quote any label with punctuation: `A["Embed (bi-encoder)"]`. Use `<br/>` for line breaks.
- No `style`, `classDef`, `click`, colors, emojis or HTML besides `<br/>` — the theme handles looks.
- Edge labels: `A -->|cache hit| B`. Databases: `I[(Index)]`. Decisions: `B{Router}`.
- The diagram must show the *mechanism* (data flow / sequence), not a mind-map of buzzwords.

## Code rules

- Python by default (TypeScript/SQL/YAML/bash when more natural). ≤ 35 lines.
- Real, current libraries (`openai`, `anthropic`, `sentence-transformers`, `numpy`, `pydantic`,
  `fastapi`, `vllm`, `transformers`, `peft`…). Short comments that explain *why*.
- Model ids are examples: write them as a constant with a comment, e.g.
  `MODEL = "gpt-4.1-mini"  # any chat model`. Code comments in English.
- Show the essential mechanism; elide boilerplate with helper names (`hybrid_search(...)`).

## Interview answers

Spoken, first person, structured: claim → reason → what I'd do / trade-off. A Staff answer names
the trade-off and the failure mode unprompted. No "Great question".

## Key points (`keyPoints`)

The page leads with them under "How it works"; `explain` becomes the folded "full explanation".
A reader who reads only the TL;DR, the diagram and these bullets must understand the concept.

- **3–5 bullets, ≤ 20 words each (EN).** One idea per bullet. Read top-down they tell the mechanism:
  what it is → how it works → the trade-off or the rule of thumb.
- **Plain words.** Short sentences, active voice, no hedging. Bold at most one key term per bullet.
- **Facts only from this concept file** (`explain`, `example`, `numbers`). No new figures; keep `~`.
- **Do not repeat the TL;DR**; build on it.
- **Spanish is authored** (neutral LatAm, `tú`); keep the English term when that is what engineers
  say (embedding, chunk, prompt, cache).
- Write them with `node tools/set-keypoints.mjs <id> <points.json>` (inserts after `explain`,
  validates, never reformats the file). Gold: `content/concepts/rag/reranking.json`.
