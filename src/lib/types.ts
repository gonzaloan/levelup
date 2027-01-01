export type Locale = "en" | "es";
export type I18n = { en: string; es: string };
export type Level = "core" | "advanced" | "staff";

export interface Domain {
  id: string;
  icon: string;
  title: I18n;
  tagline: I18n;
  concepts: string[];
}

/** What a box holds: the same in both languages, or one text for each. */
export type Cell = string | number | null | I18n;

/** One picture of a prepared run. Every list holds positions; `values` replaces the row from here. */
export interface LessonFrame {
  /** the stretch still in play, drawn as a frame */
  from?: number; to?: number;
  /** where you are, what just broke the rule, what is out of play, what already answered (trees) */
  at?: number[]; mark?: number[]; out?: number[]; on?: number[];
  values?: Cell[];
  /** chains: what joins node k to node k + 1 ("→", "←" or "") */
  arrows?: string[];
  /** what the tray holds now (a stack, a queue, what was seen) */
  items?: Exclude<Cell, null>[];
  note: I18n;
}
export interface LessonSpan { bars: [number, number][]; at?: number[]; mark?: number[]; out?: number[]; now?: number; note: I18n }

/** One stop of a lesson: a small idea in plain words, something to look at or try, maybe a question. */
export interface LessonStep {
  title: I18n;
  body: I18n;
  show?:
    | { kind: "slide"; values: number[]; size: number }
    | { kind: "hunt"; values: number[]; target: number }
    | { kind: "pair"; values: number[]; target: number }
    | { kind: "growth"; sizes: number[] }
    | { kind: "merge"; words: string[] }
    | { kind: "map"; points: { label: I18n; x: number; y: number }[]; near: number }
    | { kind: "look"; words: I18n[]; rows: { weights: number[]; note: I18n }[] }
    | { kind: "desk"; size: number; fixed: { label: I18n; tokens: number }[]; turn: { label: I18n; tokens: number }; summary: number }
    | { kind: "chances"; text: I18n; words: I18n[]; scores: number[]; by: "temperature" | "top-p"; options: number[] }
    | { kind: "parts"; names?: [I18n, I18n]; start: I18n; parts: { label: I18n; adds: I18n }[]; out: { part: number; off: I18n; on?: I18n }[]; done: I18n }
    | { kind: "order"; blocks: { label: I18n; tokens: number; changes?: boolean }[] }
    | { kind: "recall"; words: I18n[]; decoys: I18n[] }
    | { kind: "search"; docs: I18n[]; queries: { text: I18n; close: number[]; want: number }[]; by: ("words" | "meaning" | "both")[] }
    | { kind: "rerank"; q: I18n; docs: { text: I18n; fast: number; careful: number }[]; want: number; keep: number; pools: number[] }
    | { kind: "cut"; topics: I18n[]; lines: { text: I18n; topic: number }[] }
    | { kind: "page"; head: I18n; left: I18n[]; right: I18n[]; foot: I18n }
    | { kind: "filter"; people: { label: I18n; can: number[] }[]; docs: I18n[]; keep: number }
    | { kind: "verify"; sources: { id: string; text: I18n }[]; claims: { text: I18n; id: string; quote: I18n; backs: boolean }[] }
    | { kind: "quest"; goal: I18n; actions: { label: I18n; needs: number[]; got: I18n; early?: I18n }[]; end: number; done: I18n }
    | { kind: "talk"; people: I18n[]; runs: { label?: I18n; lines: { who: number; text: I18n }[]; note: I18n }[] }
    | { kind: "sort"; q: I18n; bins: I18n[]; items: { text: I18n; bin: number; why: I18n }[]; count?: boolean }
    | { kind: "slices"; versions: [I18n, I18n]; groups: { label: I18n; n: number; pass: [number, number] }[] }
    | { kind: "checks"; q: I18n; cases: { text: I18n; bad: boolean }[]; checks: { label: I18n; stops: number[]; note: I18n }[] }
    | { kind: "cutoff"; what: I18n; items: { text: I18n; score: number; bad: boolean }[]; cuts: number[]; names?: boolean }
    | { kind: "luck"; rate: number; sizes: number[] }
    | { kind: "tries"; rates: number[]; tries: number[] }
    | { kind: "live"; answer: I18n; options: { label: I18n; first: number; gap: number; whole?: boolean; note: I18n }[] }
    | { kind: "waits"; waits: number[] }
    | { kind: "stall"; people: I18n[]; long: I18n; gap: number; read: number; pieces: number }
    | { kind: "bill"; parts: { label: I18n; tokens: number; out?: boolean }[]; price: [number, number]; times: number; saves: { label: I18n; part: number; by: number; note: I18n }[] }
    | { kind: "versus"; q: I18n; amounts: I18n[]; options: { label: I18n; costs: number[] }[] }
    | { kind: "trace"; q: I18n; spans: { label: I18n; takes?: number; saw: I18n }[]; guilty: number; why: I18n }
    | { kind: "mixed"; pieces: { who: I18n; text: I18n }[] }
    | { kind: "legs"; tools: { label: I18n; has: number[] }[] }
    | { kind: "sneak"; ask: I18n; word: I18n; story: I18n; reply: I18n }
    | { kind: "mask"; parts: { text: I18n; as?: string }[]; reply: I18n }
    | { kind: "copies"; places: { label: I18n; found: I18n }[] }
    | { kind: "napkin"; lines: { label: I18n; op?: "×" | "÷"; options: { n: number; text: string | I18n }[]; gives?: I18n }[]; up?: boolean; says: { from: number; text: I18n }[] }
    | { kind: "fit"; options: { label: I18n; quality: number; wait: number; cost: number }[]; quality: number[]; wait: number[] }
    | { kind: "think"; tasks: { label: I18n; q: I18n; quick: I18n; notes: I18n[]; end: I18n; right: I18n }[]; room: number[]; each: number }
    | { kind: "photo"; prints: { text: I18n; scale: number }[] }
    | { kind: "gap"; before: I18n; after: I18n; options: I18n[]; answer: number; why: I18n }
    | { kind: "folder"; ask: I18n; before: I18n; habits: { line: I18n; bad?: boolean }[]; examples: { text: I18n; has: number[] }[] }
    | { kind: "strips"; size: number }
    | { kind: "factory"; ideas: I18n[]; who: I18n[]; how: I18n[]; batch: number }
    | { kind: "notes"; q: I18n; want: number; pieces: { text: I18n; title: I18n; note: I18n }[] }
    | { kind: "hops"; points: { x: number; y: number }[]; links: [number, number][]; start: number; star: { x: number; y: number }; keeps: number[] }
    | { kind: "zones"; points: { x: number; y: number }[]; centers: { x: number; y: number }[]; star: { x: number; y: number }; opens: number[] }
    | { kind: "ranks"; questions: { text: I18n; place: number }[]; reads: number }
    | { kind: "web"; q: I18n; names: { label: I18n; x: number; y: number }[]; docs: { text: I18n; links: [number, number][] }[]; from: number; to: number; answer: I18n }
    | { kind: "match"; words: I18n[]; texts: { label: I18n; words: I18n[]; close: number[][]; one: number }[] }
    | { kind: "replica"; pages: { name: I18n; was: I18n; now?: I18n; pieces: number; touched: number }[] }
    | { kind: "table"; room: number; papers: { label: I18n; size: number }[]; jobs: { text: I18n; needs: number[] }[] }
    | { kind: "crew"; tasks: I18n[]; jobs: { label: I18n; needs: number[] }[]; fixed: number[] }
    | { kind: "rounds"; task: I18n; rules: { label: I18n; max?: number; has?: I18n; not?: I18n }[]; ways: { label: I18n; drafts: { text: I18n; note: I18n }[] }[] }
    | { kind: "replan"; steps: I18n[]; breaks: number; news: I18n; rest: I18n[] }
    | { kind: "notebook"; says: { when: I18n; text: I18n; about?: string; note?: I18n }[]; ask: I18n; about: string }
    | { kind: "bridge" }
    | { kind: "crash"; steps: { label: I18n; pays?: boolean }[] }
    | { kind: "screen"; goal: I18n; shots: { items: { label: I18n; x: number; y: number; w: number; h?: number; soft?: boolean }[]; want: number }[]; done: I18n }
    | { kind: "load"; card: number; aside: number; cards: number[]; models: { label: I18n; size: number }[]; each: { label: I18n; size: number }[]; want: number }
    | { kind: "ride"; seats: number; jobs: { label: I18n; steps: number }[] }
    | { kind: "seating"; room: number; big: number; small: number; groups: number[] }
    | { kind: "ledger"; rows: number[][]; piece: number }
    | { kind: "picture"; bits: number[] }
    | { kind: "rulers"; values: number[]; group: number; bits: number[] }
    | { kind: "guess"; words: I18n[]; wrong: { at: number; says: I18n }[]; sizes: number[] }
    | { kind: "rush"; morning: { before: number; after: number; at: number; each: number; kitchens: number; minutes: number }; warms: number[]; watch: ("chef" | "queue" | "clock")[] }
    | { kind: "resend"; items: ("ok" | "error" | "none")[] }
    | { kind: "triage"; cases: { text: I18n; hard: boolean; sure: boolean }[]; small: number; doors: ("large" | "small" | "sure" | "check")[] }
    | { kind: "binder"; saved: I18n; answer: I18n; asks: { text: I18n; close: number; same: boolean }[]; cuts: number[] }
    | { kind: "quota"; room: number; teams: { label: I18n; calls: number; size: number }[]; calls: number; tokens: number }
    | { kind: "inspect"; people: [string, string]; first: { text: I18n; a: boolean; b: boolean }[]; rule: I18n; then: { text: I18n; ok: boolean }[] }
    | { kind: "highlight"; notes: I18n[]; claims: { text: I18n; line: number; twist?: I18n }[] }
    | { kind: "streak"; tries: string[]; looks: number[] }
    | { kind: "peek"; seed: number; from: number; days: number; margin: number; cafes: number }
    | { kind: "league"; people: { name: string; scores: number[] }[]; tests: { label: I18n; note: I18n }[] }
    | { kind: "gate"; groups: I18n[]; before: number[]; changes: { label: I18n; after: number[]; bad: boolean }[]; slacks: number[] }
    | { kind: "pages"; sheets: I18n[]; trouble: I18n; lost: I18n; back: I18n }
    | { kind: "tally"; cases: { label: I18n; answers: string[]; right: string; note: I18n }[] }
    | { kind: "tune"; rows: I18n[]; cols: I18n[]; mine: number[][]; others: number[][]; tries: number }
    | { kind: "sift"; n: number; bad: number[]; catches: number; clears: number }
    | { kind: "treehouse"; stories: { what: I18n; answers: (I18n | null)[]; say: I18n }[]; asks: I18n[] }
    | { kind: "chilly"; causes: { what: I18n; cost: number; fits: boolean[] }[]; asks: { q: I18n; a: I18n }[] }
    | { kind: "camping"; notes: { text: I18n; harm: number; then: I18n }[]; most: number }
    | { kind: "calculator"; sums: number; minutes: number; hand: number; trust: number; check: number; slips: number }
    | { kind: "fair"; jobs: { what: I18n; minutes: number; points: number; need?: I18n }[]; time: number; fine: number; first: number[] }
    | { kind: "catsitter"; pieces: { what: I18n; ask: I18n }[]; gap: number }
    | { kind: "trial"; weeks: number[]; bar: number; price: number }
    | { kind: "showing"; pieces: { what: I18n; mins: number; theirs: boolean }[]; stays: number }
    | { kind: "books"; every: number[] }
    | { kind: "kitchen"; homes: number[]; hours: number; slow: number }
    | { kind: "funnel"; people: number; steps: { what: I18n; pass: number }[]; fixes: { what: I18n; step: number; to: number }[]; worth: number; cost: number }
    | { kind: "bikes"; kids: number; hour: number; talk: number[]; each: number }
    | { kind: "parade"; pieces: { what: I18n; weeks: number }[]; fresh: number; limit: number }
    | { kind: "airport"; days: number[]; leave: number[]; need: number }
    | { kind: "faults"; list: { what: I18n; cost: number; days: number }[] }
    | { kind: "toys"; floor: number; speed: number; hour: number; coin: number }
    | { kind: "resume"; notes: { text: I18n; minutes: number; key: boolean }[]; time: number }
    | { kind: "jury"; singers: { who: I18n; marks: number[] }[]; judges: I18n[]; pull: number }
    | { kind: "chef"; days: number[]; mine: number; cooks: number; each: number; more: number }
    | { kind: "motto"; wish: I18n; rule: I18n; cases: { q: I18n; answer?: I18n }[]; minutes: number }
    | { kind: "blueprint"; people: { who: I18n; sees: I18n; costs: number }[] }
    | { kind: "oddities"; things: { thing: I18n; note: I18n; needed: boolean; happens: I18n }[] }
    | { kind: "tattoo"; list: { what: I18n; back: I18n; undo: number; wrong: boolean }[]; think: number; line: number }
    | { kind: "moped"; buy: number; keep: number; rent: number; months: number[] }
    | { kind: "neighbours"; people: { who: I18n; fear?: I18n; fix?: I18n }[]; need: number }
    | { kind: "mechanic"; lines: { text: I18n; secs: number; tells?: string }[]; patience: number[] }
    | { kind: "mess"; places: { what: I18n; ugly: number; minutes: number; times: number; hours: number }[]; hours: number }
    | { kind: "robot"; jobs: { what: I18n; then: I18n; wow: number; marks: number[] }[] }
    | { kind: "gps"; me: [number, number]; friend: [number, number]; felt: number }
    | { kind: "lemonade"; months: { name: I18n; spent: number; cups: number }[] }
    | { kind: "leak"; rate: number; find: number; tap: number; muddle: number }
    | { kind: "stuck"; people: { who: I18n; says: I18n; needs: "tell" | "ask" | "open"; then: { tell: I18n; ask: I18n; open: I18n } }[] }
    | { kind: "tale"; pieces: { text: I18n; secs: number; tells: "where" | "mine" | "did" | "end" | "learnt" | null }[]; limit: number }
    | { kind: "reception"; teams: I18n[] }
    | { kind: "vacuums"; crumbs: number; a: number[]; b: number[] }
    | { kind: "barbers"; clients: { who: I18n; at: number; cut: string }[]; names: string[]; known: number; fresh: number }
    | { kind: "boots"; boxes: { size: number; sold: "no" | "before" | "today" }[]; size: number; bring: number }
    | { kind: "bookshop"; books: number; read: number; card: number; customers: number[]; day: number }
    | { kind: "mixer"; posts: { text: I18n; like: number; comment: number; hide: number }[]; weights: { like: number; comment: number; hide: number } }
    | { kind: "poster"; offers: { who: I18n; deal: I18n; pays: number; of: number; guess: number }[] }
    | { kind: "doubts"; orders: { what: I18n; amount: number; doubt: number }[]; line: number }
    | { kind: "sieves"; notes: { known: number; clear: number; close: number; hard: number }; seconds: number; cents: number }
    | { kind: "learner"; roads: I18n[]; skills: number[]; share: number[]; lessons: number; pass: number; floor: number }
    | { kind: "keylist"; at: number; every: number[]; people: [string, string] }
    | { kind: "refunds"; claims: { who: I18n; says: I18n; own: boolean; amount: number; trick: boolean }[]; limits: number[] }
    | { kind: "buffet"; guests: { who: string; trips: number; plate: number }[]; food: number; trips: number; grams: number }
    | { kind: "whisper"; text: I18n; wait: number; think: number[] }
    | { kind: "totals"; lines: { ticket: number; what: I18n; price: number; back?: boolean }[]; who: string }
    | { kind: "smudges"; papers: { shop: string; lines: number[]; total: number; account: string; known: string | null; wrong: boolean }[] }
    | { kind: "poll"; things: I18n[]; reviews: { text: I18n; says: { what: number; good: boolean }[]; trick?: boolean }[] }
    | { kind: "library"; questions: number; friends: number[]; hours: number; book: number; note: number; desk: number }
    | { kind: "phones"; times: number[]; limits: number[] }
    | { kind: "silence"; says: { text: I18n; pause: number; done: boolean }[]; waits: number[]; meaning: number }
    | { kind: "target"; size: number; from: number; to: number; archers: { who: string; arrows: number[] }[] }
    | { kind: "clerks"; people: string[]; mail: { who: number; n: number }[]; lines: number; workers: number[] }
    | { kind: "fridge"; temps: number[]; breaks: number }
    | { kind: "flyers"; real: number[]; twice: number; late: number }
    | { kind: "ballots"; flavours: I18n[]; votes: number[][] }
    | { kind: "lineup"; size: number; every: number; you: { who: string; place: number }[]; from: number; to: number }
    | { kind: "scoops"; stands: number; limit: number }
    | { kind: "doorsteps"; houses: string[]; found: { house: number; page: number }[]; helpers: number }
    | { kind: "keepers"; people: string[]; before: I18n; now: I18n }
    | { kind: "menu"; waiters: number; knows: number; soup: number; most: number }
    | { kind: "till"; price: number }
    | { kind: "courier"; from: number; to: number; n: number }
    | { kind: "jackets"; fans: { who: string; seat: number; at: number; pays: number | null }[]; seats: number; mins: number }
    | { kind: "supper" }
    | { kind: "scissors"; text: I18n; more: I18n; swap: [I18n, I18n]; first: I18n; size: number }
    | { kind: "coats"; luck: number[]; seconds: [number, number, number] }
    | { kind: "postcards"; friends: number; fans: number; follows: { friends: number; stars: number } }
    | { kind: "replies"; people: string[]; clocks: number[]; msgs: { who: number; sent: number; gets: number[]; text: I18n }[] }
    | { kind: "doorbell"; notes: { kind: "ad" | "friend" | "code" | "alarm"; twin?: boolean; icon: string; text: I18n }[] }
    | { kind: "begins"; orders: { word: I18n; n: number }[]; spell: string }
    | { kind: "film"; signal: number[]; sizes: number[]; secs: number }
    | { kind: "taxis"; rows: string[]; you: number; cars: { name: string; at: number }[] }
    | { kind: "tourists"; people: [number, number][]; wide: number; tall: number; block: number; cafes: [number, number, number] }
    | { kind: "sheet"; text: I18n; gone: I18n; more: I18n; spot: I18n }
    | { kind: "trivia"; friends: number[]; readings: number; nights: number[]; dinner: number }
    | { kind: "repairs"; experts: I18n[]; things: number[]; minutes: number }
    | { kind: "salt"; critic: number[]; diners: number[]; leash: number }
    | { kind: "drafts"; start: { warm: number; long: number }; pairs: { yes: I18n; no: I18n; warm: number; long: number }[]; letters: I18n[] }
    | { kind: "attempts"; levels: { label: I18n; comes: number[] }[] }
    | { kind: "album"; cards: { kind: "good" | "copy" | "near" | "bad" | "exam"; icon: string; label: I18n }[] }
    | { kind: "piano"; days: number }
    | { kind: "abroad"; takes: { label: I18n; weeks: number }[]; tasks: { label: I18n; by: number[] }[] }
    | { kind: "flashcards"; shelves: I18n[]; asks: { label: I18n; right: number; goes: number[] }[]; ways: I18n[] }
    | { kind: "tables"; need: number; room: number; counts: number[] }
    | { kind: "building"; doors: I18n[]; visits: { label: I18n; door: number; own: boolean }[] }
    | { kind: "house"; spots: { label: I18n; open: boolean; again?: boolean }[] }
    | { kind: "jars"; dishes: { label: I18n; lot: string }[]; bad: string }
    | { kind: "thumbs"; cases: { q: I18n; honest: I18n; nice: I18n }[]; fresh: { q: I18n; honest: I18n; nice: I18n } }
    | { kind: "entrance"; groups: { label: I18n; people: number; seen: number[] }[]; heights: number[]; cats: number[] }
    | { kind: "uses"; tools: I18n[]; uses: { label: I18n; tier: number; duty: I18n }[] }
    | { kind: "inspector"; asks: I18n[]; habits: { label: I18n; minutes: number; shows: I18n[] }[] }
    | { kind: "crayon"; wide: number; tall: number; room: number[]; door: [number, number]; from: number; steps: number; things: { icon: string; label: I18n; at: number }[] }
    | { kind: "spot"; signs: { who: I18n; text: I18n; later?: I18n }[] }
    | { kind: "fridays"; plans: { label: I18n; fails: number[] }[]; nights: number }
    | { kind: "helper"; stops: { label: I18n; price: number; yours: boolean }[]; carries: { label: I18n; limit: number | null; only: boolean }[] }
    | { kind: "mise"; orders: { label: I18n; dish: number; sauce: number }[]; minutes: number[] }
    | { kind: "newCook"; dishes: { label: I18n; old: number; good: number; bad: number; wrong?: I18n; mends?: number; spoils?: [number, number] }[]; notes: I18n[] }
    | { kind: "wheel"; causes: { label: I18n; per: number }[]; guess: number[] }
    | { kind: "sketches"; yours: number[]; photos: number[][]; keeps: number[] }
    | { kind: "pocket"; moments: { label: I18n; hard?: boolean; secret?: boolean; tunnel?: boolean; times?: number }[] }
    | { kind: "maze"; rows: string[] }
    | { kind: "dress"; things: { label: I18n; needs: number[] }[]; twist: { label: I18n; at: number; needs: number } }
    | { kind: "captains"; people: string[]; joins: [number, number][] }
    | { kind: "journey"; places: { label: I18n; x: number; y: number }[]; roads: { a: number; b: number; cost: number }[]; from: number; to: number }
    | { kind: "stairs"; steps: number }
    | { kind: "coins"; sets: { label: I18n; coins: number[] }[]; amount: number }
    | { kind: "cats"; size: number }
    | { kind: "contacts"; names: string[] }
    | { kind: "shelfful"; books: I18n[]; room: number; most: number }
    | { kind: "stock"; cities: I18n[]; days: [number, number, number]; most: number }
    | { kind: "upload"; size: number; part: number; mb: number }
    | { kind: "filing"; papers: number[]; tray: number }
    | { kind: "lamps"; size: number; guests: number; people: { name: string; at: number[] }[] }
    | { kind: "watches"; people: string[]; messages: { who: number; at: number; after: number | null; text: I18n }[]; fast: number; hour: number }
    | { kind: "rumor"; sizes: number[]; tells: number }
    | { kind: "pen"; people: [string, string]; lent: number; naps: number[]; first: number; writes: [number, number] }
    | { kind: "tunnel"; real: number[]; late: { at: number; arrives: number; n: number }[]; waits: number[]; hour: number }
    | { kind: "mailbox"; parcels: number[]; every: number[]; minutes: number }
    | { kind: "nearby"; places: [number, number][]; spots: { label: I18n; at: [number, number] }[]; size: number; cell: number; metres: number }
    | { kind: "badges"; people: { label: I18n; card: boolean; opens: number[]; gone: boolean }[]; doors: I18n[] }
    | { kind: "cipher"; text: I18n; most: number }
    | { kind: "rollout"; people: number; steps: number[]; usual: number; recipes: { label: I18n; complain: number }[] }
    | { kind: "tray"; items: I18n[]; orders: number[]; room: number; near: number; far: number }
    | { kind: "rail"; orders: I18n[]; people: I18n[] }
    | { kind: "presses"; who: string; amount: number; lost: number }
    | { kind: "redial"; people: number; can: number; minutes: number }
    | { kind: "refill"; room: number; per: number; games: { label: I18n; costs: number }[] }
    | { kind: "door"; can: number; come: number; patience: number; room: number; turns: number; each: number }
    | { kind: "lanes"; carts: number[]; lanes: number; best: number }
    | { kind: "allowance"; minutes: number; quiet: number; weeks: { label: I18n; costs: number }[] }
    | { kind: "rewind"; ways: { label: I18n; every: number; shut: number; costs: number; note: I18n }[]; hours: number[] }
    | { kind: "cross"; q: [I18n, I18n]; a: I18n[]; b: I18n[]; cells: { rows: { label: I18n; value: string | I18n; size: number; bad?: boolean }[]; note: I18n }[][] }
    | { kind: "panels"; hours: { at: string; min: number }[]; parts: { label: I18n; was: number; now: number }[]; notes: { at: string; text: I18n }[]; says: I18n[]; why: I18n }
    | { kind: "tank"; flats: { label: I18n; wants: number }[]; room: number; big: { flat: number; wants: number; label: I18n }; costs: number[] }
    | { kind: "hold"; cut: number; every: number; orders: { label: I18n; takes: number }[] }
    | { kind: "checkup"; stations: { label: I18n; busy: number; line: number; broken: number }[]; guilty: number; why: I18n }
    | { kind: "kiosk"; stalls: { name: string; flag: boolean; open: boolean }[]; people: number }
    | { kind: "offices"; people: { at: 0 | 1; seat: number }[]; cut: [number, number] }
    | { kind: "mirrors"; lags: number[]; times: number[] }
    | { kind: "heirs"; names: I18n[]; behind: number[]; each: number[]; most: number }
    | { kind: "drawers"; who: I18n[]; days: I18n[]; orders: { who: number; day: number }[] }
    | { kind: "round"; guests: number[]; waiters: number[]; extra: number }
    | { kind: "council"; names: I18n[]; sizes: number[] }
    | { kind: "closet"; coats: { no: number; tags: I18n[] }[]; asks: { text: I18n; no?: number; tags?: string[] }[] }
    | { kind: "tabs"; pages: number; rows: number; asks: { text: I18n; times: number }[] }
    | { kind: "statement"; moves: { day: I18n; text: I18n; n: number }[]; asks: { text: I18n; upto?: number; marks?: number[]; says: I18n }[] }
    | { kind: "unwind"; steps: { label: I18n; undo: I18n; costs: number }[]; reason: I18n; fee: number }
    | { kind: "errand"; each: number; whole: number; says: number; real: number }
    | { kind: "doors"; people: I18n[]; rows: { who: number; text: I18n }[]; screens: { label: I18n; forgot?: boolean }[] }
    | { kind: "doorway"; slow: number; from: number; work: number; limit: number; gap: number; end: number }
    | { kind: "upkeep"; top: number; falls: number[] }
    | { kind: "asof"; writes: { at: number; text: string }[]; asks: number[]; end: number }
    | { kind: "twins"; rows: string[]; clues: { label: I18n; study: number[]; live: number[] }[]; why: I18n }
    | { kind: "shift"; groups: I18n[]; before: number[]; weeks: number[][] }
    | { kind: "labels"; labels: I18n[]; room: number; asks: { text: I18n; needs: number; yes: I18n; no: I18n }[] }
    | { kind: "bake"; sugar: I18n[]; time: I18n[]; marks: number[][]; other: number[][]; tries: number }
    | { kind: "dials"; dials: I18n[]; room: number; cases: { text: I18n; days: (number | null)[] }[]; end: number }
    | { kind: "counter"; items: { label: I18n; people: number; ways: { happy: number; thrown: number; note: I18n }[] }[] }
    | { kind: "feed"; topics: { face: string; label: I18n }[]; rounds: number }
    | { kind: "pipes"; nodes: { label: I18n; from: number[] }[]; mud: number; filters: { at: number; label: I18n; note: I18n }[] }
    | { kind: "curve"; known: { x: number; y: number }[]; fresh: { x: number; y: number }[]; bends: number[] }
    | { kind: "downhill"; start: number; strides: number[] }
    | { kind: "nights"; practice: number[]; exam: number[] }
    | { kind: "fences"; sheep: [number, number][]; others: [number, number][]; fences: { from: [number, number]; to: [number, number] }[] }
    | { kind: "boost"; rows: { label: I18n; value: number; has: boolean[] }[]; questions: I18n[]; rate: number; enough: number }
    | { kind: "clues"; base: number; clues: { label: I18n; old: number; now: number; note: I18n }[] }
    | { kind: "umbrella"; days: { says: number; days: number; rain: number }[]; wets: { label: I18n; cost: number }[] }
    | { kind: "duel"; items: I18n[] }
    | { kind: "shelf"; items: { label: I18n; likes: number }[]; seen: number[] }
    | { kind: "stalls"; names: I18n[]; rates: number[]; visits: number; seed: number }
    | { kind: "stencil"; drawing: string[]; stencils: { label: I18n; cells: number[][]; note: I18n }[] }
    | { kind: "party"; pairs: { photo: string; text: I18n }[]; start: { photos: { x: number; y: number }[]; texts: { x: number; y: number }[] }; asks: { text: I18n; at: number }[]; rounds: number }
    | { kind: "develop"; drawings: { label: I18n; rows: string[] }[]; steps: number[]; seeds: number[] }
    | { kind: "odds"; rates: number[]; steps: number[]; again?: boolean }
    | { kind: "clock"; tasks: { label: I18n; time: number }[]; unit: string; limit?: number }
    | { kind: "vote"; voters: I18n[]; cases: { text: I18n; bad: boolean; votes: boolean[] }[] }
    | { kind: "plugs"; apps: I18n[]; systems: I18n[]; sizes: [number, number][] }
    | { kind: "pick"; q: I18n; out?: I18n; options: { label: I18n; rows?: { label: I18n; value: string | I18n; size: number; bad?: boolean }[]; text?: I18n; note: I18n }[] }
    | { kind: "frames"; shape?: "chain" | "tree" | "chips"; values: Cell[]; tray?: I18n; frames: LessonFrame[] }
    | { kind: "spans"; max: number; frames: LessonSpan[] }
    | { kind: "code"; lang: string; title: I18n; source: string };
  ask?: { q: I18n; options: I18n[]; answer: number; why: I18n };
}

export interface Concept {
  id: string;
  domain: string;
  level: Level;
  title: I18n;
  aliases: string[];
  tldr: I18n;
  lesson: LessonStep[];
  explain: I18n;
  keyPoints?: I18n[];
  diagram?: { code: string; caption: I18n };
  code?: { lang: string; title: I18n; source: string };
  example: I18n;
  deepDive?: { title: I18n; body: I18n }[];
  pros: I18n[];
  cons: I18n[];
  whenToUse: I18n;
  whenNotToUse: I18n;
  numbers?: I18n[];
  pitfalls: I18n[];
  interview: { q: I18n; a: I18n }[];
  related: string[];
  sources: { title: string; url: string }[];
}

/** Client-side search record (generated by tools/build-content.mjs). */
export interface SearchDoc {
  id: string;
  d: string; // domain
  l: Level;
  t: string; // title (current locale)
  o: string; // title (other locale)
  a: string; // aliases
  s: string; // tldr
  b: string; // explanation (plain, truncated)
  q: string; // interview questions
}

/** Practice card (generated). */
export interface QADoc {
  k: string; // stable key: conceptId#index
  id: string;
  d: string;
  t: string;
  q: string;
  a: string;
}
