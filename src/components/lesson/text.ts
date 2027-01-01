// The words the lesson's widgets share.
const stop = (x: string) => (x.endsWith("?") ? x : `${x}.`);

export const T = {
  en: {
    back: "Back", next: "Next", again: "Again", of: (i: number, n: number) => `${i} of ${n}`, row: "Row", empty: "nothing", try: "Try it", right: "That's it.", wrong: "Not that one. Try again.",
    sum: "This stretch adds up to", best: "Best so far", more: "Keep going to the end to be sure.", all: (n: number, b: string): string => `You checked all ${n} stretches. The best one is ${b}.`,
    find: (x: number): string => `Find the ${x}`, card: (k: number, v?: number): string => (v === undefined ? `Card ${k}, face down` : `Card ${k}: ${v}`), start: "Tap a card to turn it over.",
    low: (v: number, x: number): string => `${v} is less than ${x}. Nothing to its left can be the one.`, high: (v: number, x: number): string => `${v} is more than ${x}. Nothing to its right can be the one.`,
    found: (n: number, most: number): string => `Found it in ${n === 1 ? "1 look" : `${n} looks`}. Always turning over the middle one, it never takes more than ${most}.`,
    pair: (x: number): string => `Two that add up to ${x}`, swap: (a: number, b: number): string => `Swap the ${a} for the ${b}`, short: (n: number): string => `${n} short.`, over: (n: number): string => `${n} over.`,
    lower: "That would add up to even less, and you're already short. Try the other side.", higher: "That would add up to even more, and you're already over. Try the other side.",
    pairFound: (n: number, all: number): string => `Found it in ${n} moves. There were ${all} pairs to check one by one.`,
    size: "How many items?", grow: { log: "Halve what's left each time", n: "Go through the list once", nlogn: "Sort the list", n2: "Compare each one with all the rest" }, steps: "steps",
    speed: "Assuming 200 million steps per second. The cross means: more than 1 second.", less: "under 1 ms", units: { ms: "ms", s: "s", min: "min", h: "h" }, fits: "fits in 1 second", not: "doesn't fit in 1 second", model: "The model answers",
    merge: {
      start: "Count them in both words.", q: "Which pair appears the most?", again: "Now look again.", learned: "Pieces learned",
      less: (p: string, n: number): string => `“${p}” appears ${n === 1 ? "once" : `${n} times`}. Another pair appears more.`, glued: (p: string, n: number): string => `“${p}” appears ${n} times. From now on it's a single piece.`,
      done: (x: string): string => `No pair repeats anymore. ${x}`, count: (w: string, n: number): string => `${w} is ${n === 1 ? "1 piece" : `${n} pieces`}.`,
    },
    map: { start: "Tap a word to see what's close to it.", near: (x: string[]): string => `Closest: ${stop(x.join(" and "))}` },
    look: { start: "Tap a word to see where it looks.", later: "It can't see the words that come after." },
    desk: {
      used: (a: string, b: string): string => `${a} of ${b} tokens used`, summary: "Summary", add: "Add a message", drop: "Drop the oldest", sum: "Summarize", start: "Add messages until it's full.",
      added: (left: string): string => `${left} left.`, full: (left: string, need: string): string => `It doesn't fit: ${left} left and the message needs ${need}. Make room.`,
      cut: "The oldest message is gone. For the model, it never existed.", summed: (n: number, a: string, b: string): string => `${n} messages went from ${a} tokens to ${b}. A detail, such as a number, may have been lost.`,
    },
    chances: { temperature: "Temperature", "top-p": "Top-p", draw: "Pick 10 times", redraw: "Another 10", out: "out" },
    parts: { q: "Tap to add each part.", yours: "What you ask", back: "What you get", left: (n: number): string => `${n === 1 ? "1 part" : `${n} parts`} to add.` },
    order: {
      q: "Second call: how much is reused?", same: "always the same", changes: "changes every time", up: (x: string): string => `Move up: ${x}`, down: (x: string): string => `Move down: ${x}`,
      reused: "Tokens reused", again: "Tokens processed again", best: "That's it. Everything that never changes is reused.", none: (x: string): string => `“${x}” is first and it changes, so nothing after it can be reused.`, cut: (x: string): string => `Reuse stops at “${x}”, the first one that changes.`,
    },
    recall: {
      intro: (n: number): string => `You'll see ${n} words, one per second. Try to remember them.`, start: "Start", which: "Which ones did you see? Tap them.", done: "See my result", result: "How many you remembered",
      where: ["The first ones", "The middle ones", "The last ones"], of: (a: number, b: number): string => `${a} of ${b}`,
      dip: "You lost more in the middle. It happens to almost everyone.", flat: "Good memory! Most people lose more of the ones in the middle.",
    },
    search: {
      q: "Search for:", by: "How do you search?", words: "By words", meaning: "By meaning", both: "Both", want: "This one answers", points: (x: string): string => `${x} points`, place: (n: number): string => `#${n}`, no: "none",
      places: (a: string, b: string): string => `words ${a}, meaning ${b}`, first: "The one that answers came first.", later: (n: number): string => `The one that answers came in place ${n}.`,
      missing: "The one that answers doesn't show up: it shares no word with the search.", none: "Nothing. No text shares a word with the search.",
    },
    rerank: {
      q: "How many does the careful reader check?", zero: "None", first: (n: number): string => `The first ${n}`, fast: (n: number): string => `quick: ${n}`, careful: (n: number): string => `careful: ${n}`, sent: "goes to the model",
      good: "The one that answers goes to the model.", unread: (n: number, pool: number): string => `The one that answers was in place ${n}, and only the first ${pool} were checked. Nobody read it.`, bad: (n: number, keep: number): string => `The one that answers is in place ${n}, and only the first ${keep} go to the model.`,
    },
    cut: {
      q: "Where do you cut?", cut: "Cut here", join: "Join", after: (what: string, line: string): string => `${what}, after: ${line}`, mixes: (x: string[]): string => `Mixes ${x.join(", ")}`,
      mixed: (n: number): string => `${n === 1 ? "1 piece mixes" : `${n} pieces mix`} topics.`, split: (x: string): string => `“${x}” ended up split.`, done: (n: number): string => `That's it: ${n} pieces, each about one thing.`,
    },
    page: {
      q: "How does the program read it?", across: "Line by line", columns: "Column by column", clean: "And without header or footer", drawn: "The page, with the order in which each line is read", out: "What comes out",
      say: { across: "It mixed the two columns: which one went up 4%?", columns: "Now it makes sense. But the header and the footer would repeat on every page.", clean: "Only the content, in order. This can be searched." },
    },
    filter: {
      who: "Who is asking?", when: "When are the ones they can't read removed?", after: "After choosing", before: "While searching", in: "goes to the model", drop: "removed", skip: "skipped", unseen: "not looked at",
      dropped: (keep: number, out: number, got: number): string => `It took the ${keep} closest and removed ${out === 0 ? "none" : out}. ${got === 0 ? "Nothing is left." : `${got} left.`}`, skipped: (out: number, got: number): string => out === 0 ? `It didn't have to skip any: it has ${got}.` : `It skipped ${out} on the way and kept going until it had ${got}.`,
    },
    quest: { start: "Tap what you would do first.", next: "And now?", again: "You already did that. It says the same.", over: (n: number, few: number): string => (n === few ? `Done in ${n} steps, the fewest possible.` : `Done in ${n} steps. ${few} were enough.`) },
    slices: {
      q: "How do you look at it?", all: "All together", group: "By group", total: "Every case", cases: (n: number): string => `${n} cases`,
      up: (n: number): string => (n > 0 ? `It goes up ${n} points. It looks better.` : `It goes down ${-n} points.`), down: (x: string[]): string => (x.length ? `But it got worse in: ${x.join(", ")}.` : "Nothing got worse."),
    },
    cutoff: {
      q: "From how many points does it act?", of: (n: number, all: number): string => `${n} of ${all}`, caught: "Caught", fuss: "False alarm", missed: "It got through", fine: "Left alone",
      right: (x: string): string => `Of what it flagged, was ${x}`, got: (x: string): string => `Of all the ${x}, it caught`, precision: "Precision", recall: "Recall",
    },
    luck: {
      q: "How many questions?", go: "Measure again", first: (n: number): string => `It got ${n}%. Measure it again: nothing has changed.`, range: (k: number, a: number, b: number): string => `Measured ${k} times: from ${a}% to ${b}%.`,
      more: "And it's the same assistant.", truth: (n: number): string => `The real figure was always ${n}%.`,
    },
    tries: {
      rate: "How often does one try work?", of: (n: number): string => `${n} of 10`, tries: "How many tries?", need: "What do you need?", one: "That one works", all: "That all of them work",
      say: (n: number): string => `About ${n} of 100 tasks turn out well.`,
    },
    sort: { most: (x: string, n: number, all: number): string => `The biggest group is “${x}”: ${n} of ${all}. Start there.`, look: (x: string): string => `It goes in “${x}”.`, over: (n: number, all: number): string => `${n} of ${all} on the first try.` },
    live: {
      q: "Which one do you ask?", ask: "Ask", again: "Ask again", model: "The assistant", start: "Ask, and wait.", waiting: "Waiting…", writing: "Writing…",
      say: (a: string, b: string): string => `First word: ${a}. Finished: ${b}.`,
    },
    waits: {
      q: "Which number do you use?", by: { mean: "The average", p50: "Half of them (p50)", p95: "Almost all (p95)" }, chart: (n: number, max: string): string => `How long ${n} people waited. The slowest one, ${max}.`,
      mean: (x: string, k: number, max: string): string => `${x} on average. It sounds fine. But ${k} people waited much longer, up to ${max}.`, p50: (x: string): string => `Half of them waited ${x} or less. It says nothing about the other half.`,
      p95: (n: number, all: number, x: string): string => `${n} of ${all} waited ${x} or less. Now you can see that someone waits a lot.`,
    },
    stall: {
      q: "How does it read the long one?", whole: "All at once", parts: (n: number): string => `In ${n} pieces`, axis: (x: string): string => `Each line is a new word. From left to right, ${x}.`, pause: (x: string): string => `The longest silence: ~${x}.`,
      frozen: "Everyone stops while it reads.", flowing: (x: string): string => `Everyone goes a bit slower, and nobody stops. The long one gets its first word after ~${x}.`,
    },
    bill: { month: "a month", q: "Which savings do you try?", start: "Tap one and look at the bill.", less: (n: number): string => `You pay ${n}% less.`, all: "And the model is still the same." },
    versus: { wins: (x: string): string => `Cheaper: ${x}.`, by: (x: string): string => `You save ${x}.` },
    trace: { start: "Open each step: what went in, and what came out.", blame: "It was this one", clear: (x: string): string => `“${x}” did its job with what it was given. Keep looking.`, found: (x: string): string => `It was “${x}”.` },
    mixed: { q: "Who's reading?", you: "You", model: "The model", clear: "You can tell who says each thing.", flat: "It's all one text. Even if you add marks between the parts, they're no wall: the last sentence sounds like one more order." },
    legs: {
      q: "What do you connect to it?", names: ["It sees private things", "It reads text from strangers", "It can send things out"], yes: "Yes", no: "No", start: "Tap one and see what it brings.",
      open: "Now you can be robbed.", alone: "And it's a single tool: it brings all three.", together: "None of these tools was dangerous on its own.", shut: "The theft can't be completed.", missing: (x: string): string => `Still a no: “${x}”.`,
    },
    sneak: {
      q: "How do you ask?", how: { plain: "As it is", numbers: "With numbers", dots: "With dots", base64: "In Base64", story: "As a story" }, where: "Where does the filter stand?", in: "On the way in", out: "On the way out", asked: "You",
      stopped: "Stopped.", passed: "It got through.", saw: (w: string): string => `The filter saw “${w}” in your message.`, blind: (w: string): string => `“${w}” isn't there, so the filter sees nothing odd. The model understands it.`, exit: (w: string): string => `However you asked, “${w}” is in the answer, and it isn't shown.`,
    },
    mask: {
      q: "Tap everything that points to a person.", start: "Would it help someone know who it is?", no: (x: string): string => `“${x}” doesn't say who it is.`, left: (n: number): string => `${n} left to cover.`,
      eyes: "Who's looking?", model: "The model", log: "The log", person: "The person", reads: "What it reads", writes: "What it answers", keeps: "What it keeps", gets: "What they get",
      say: { model: "It works with tickets. It never knew who it was.", log: "Erased for good. There's no ticket to give it back.", person: "At the last step, each ticket turns back into the real thing. Only here." },
    },
    copies: { gone: "Deleted", here: "Delete here too", del: (x: string): string => `Delete it here too: ${x}`, left: (n: number): string => `They're still in ${n === 1 ? "1 place" : `${n} places`}.`, none: "Now it's true.", done: "There's no copy left." },
    napkin: { q: "Change a number and follow it to the end.", million: ["million", "million"] },
    fit: {
      quality: "How often does it have to be right, at least?", wait: "How long can it take, at most?", row: (q: number, w: number, c: number): string => `${q}% · ${w} s · $${c.toFixed(c % 1 ? 2 : 0)}`, key: "Answers it gets right · what 95 of every 100 people wait, at most · price of 1,000 questions.",
      low: "It gets too much wrong.", slow: "Too slow.", ok: "It passes, and costs more.", best: "The cheapest that passes.", beaten: (x: string): string => `“${x}” is as good or better in all three.`,
      pass: (n: number, all: number): string => `${n} of ${all} ${n === 1 ? "passes" : "pass"}.`, none: "Accept less in one of the two, or try another idea.", then: (x: string): string => `You'd choose “${x}”.`,
    },
    think: {
      task: "What do you ask it?", room: "How much paper do you give it?", none: "None", lines: (n: number): string => `${n} lines`, notes: "Its notes", answer: "Its answer", empty: "(nothing: it ran out of paper)", pay: "Notes you pay for", tokens: (n: number): string => `~${n} tokens`,
      say: { wrong: "It said the first thing that seemed right.", cut: "It was on the right track. But the notes used up the space, and there was none left to answer. And you pay for them too.", worth: "One step at a time, and it got there. Here the paper was worth it.", waste: "Right, but it already knew. You paid and waited for nothing.", enough: "Right the first time. It didn't need any paper." },
    },
    photo: {
      q: "How do you send it?", ways: ["At full size", "Half the size", "A quarter", "A quarter, and the small print apart"], whole: "The receipt, as the model gets it", piece: "The small print, cut out at full size", pay: "You pay for", squares: (n: number): string => `${n} squares`, reads: "What can be read", lost: "A smudge. The model may make it up.",
      say: ["Everything can be read, and it's the most expensive way.", "Four times cheaper. The big letters hold up, the small print doesn't.", "Almost free, and only the biggest is left.", "It costs the same as half the size. And this way the small print can be read."],
    },
    gap: {
      one: "You can only see what comes before. What's the missing word?", both: "Now you see both sides. What was it?", start: "Say what seems most likely.", any: "It could be. With only that, all three fit.", show: "See the rest", again: "Choose again.", no: "It doesn't fit with what comes after.",
    },
    folder: {
      q: "What do you put in the folder it studies?", asks: "Someone writes", says: (n: number): string => (n ? "It answers, after studying" : "It answers, before studying"), start: "It isn't wrong. But it isn't how your team answers.", some: "It's already copying what most of the examples do. Something is still missing.",
      mixed: "Each example says it in its own way, and it doesn't know which one to copy.", good: "It answers like your team. Nobody explained the rules to it: it took them from the examples.", bad: "It also copied the bad part. Nobody told it that was wrong: it was in the folder.",
    },
    strips: {
      q: "Tap the squares on the edges: the strip above and the one on the left.", top: (n: number): string => `Above, ${n}`, side: (n: number): string => `Left, ${n}`, train: "Numbers you move", changed: "Numbers that change in the table", of: (n: number, all: number): string => `${n} of ${all}`,
      start: "A cell changes when both its strips are on.", some: "Each one you tap changes a whole row or column.", all: (a: number, b: number): string => `With ${a} numbers you changed ${b}. And in a big table the difference is enormous.`,
    },
    factory: {
      q: "Ask a model for questions to test your assistant.", who: "Vary who writes", how: "Vary how they write", last: "The last three", written: "Written", different: "Really different", go: (n: number): string => `Write ${n} more`,
      say: (made: number, different: number, all: number): string => (different === all ? `It has run out of ideas: it only knows ${all}, and the rest are copies.` : different > made * 0.7 ? "Most of them are different. This does cover more cases." : `${made - different} are copies. With this recipe there are ${all} possible.`),
    },
    notes: { asks: "Someone looks for", q: "How do you store the pieces?", ways: ["Alone", "With the title", "With a note"], first: "It's the first one. Now it says who and when." },
    hops: {
      q: "How many do you keep in mind?", keep: (n: number): string => (n === 1 ? "Only the closest" : `The ${n} closest`), drawn: "A map of points joined by roads, with a star", looked: "Points you looked at", of: (n: number, all: number): string => `${n} of ${all}`, go: "Ask the next one",
      start: "You're at the big point. You only know its neighbors.", step: (n: number): string => (n ? `It introduces you to ${n === 1 ? "1 more" : `${n} more`}. You go to the closest to the star that you haven't asked yet.` : "It doesn't introduce you to anyone new."),
      stuck: "None of the ones you have in mind takes you any closer, so you stop. But the closest was another one: the one with the circle.", found: (n: number, all: number): string => `You arrived, and it really is the closest. You looked at ${n} of ${all}.`,
    },
    zones: {
      q: "How many zones do you open?", n: (n: number): string => (n === 1 ? "Only the closest" : `The ${n} closest`), all: "All of them", drawn: "A map cut into zones, with a star near a border",
      missed: "It gave you the best one of that zone. But the closest was on the other side of the border: the one with the circle.", found: "Now it did find the closest one, without opening the rest.", whole: "It never misses. But you looked at all of them, and that's what you wanted to avoid.",
    },
    ranks: {
      q: (n: number): string => `The search brings 10. The model only reads the first ${n}. Move the right page.`, up: "Up", down: "Down", place: (n: number): string => `Place ${n}`, none: "It isn't there", found: "It's among the 10", read: "The model reads it", mrr: "How high up (MRR)", of: (n: number, all: number): string => `${n} of ${all}`,
      lost: "There's a page that the search didn't even bring. No model can answer that one: you have to fix the search.", low: "They're all there, but some too low down: the model never reads them. It's enough to sort them better.", good: "The model gets them all. If it answers badly now, the fault is in the writing.", top: "Perfect: always the first one.",
    },
    web: { docs: "Documents you can read", start: "Tap a document to read it.", some: (n: number): string => `${n === 1 ? "1 thread" : `${n} threads`}. You can't get from one to the other yet.` },
    match: {
      which: "Which text do you look at?", ask: "The question, word by word", text: "The text, and what each word found", total: (n: number): string => `Added up: ${n}.`,
      one: (x: string, [a, b]: number[]): string => `With a single point for each text, “${x}” won (${a} to ${b}).`, many: (x: string): string => `Word by word, “${x}” wins.`,
    },
    replica: {
      q: "How do you update the copy?", ways: { none: "Not yet", all: "All of it again", changed: "Only what changed", both: "What changed and what was deleted" }, original: "Original", copy: "Copy", deleted: "Deleted", redone: "Pieces done again", of: (n: number, all: number): string => `${n} of ${all}`,
      say: { none: "The assistant reads the copy. It answers with old things, and very sure of itself.", all: "It's all right. But you did everything again because of a few changes.", changed: "Almost free. But nobody told the copy that a page was deleted, and it's still there.", both: "The same work, and nothing is left over. This is how it's done." },
    },
    table: {
      q: "Which step are you on?", papers: "Tap to put it on the table or take it away", size: (n: number): string => `${n}`, used: "Room taken", of: (n: number, all: number): string => `${n} of ${all}`,
      full: "It doesn't fit. Something is going to fall off, and you don't choose what.", missing: "It fits, but something this step needs is missing. It'll have to guess.", extra: (n: number): string => `It works. But ${n === 1 ? "there's 1 thing" : `there are ${n} things`} it doesn't need: it pays for reading ${n === 1 ? "it" : "them"}, and gets distracted.`, right: "Exactly what this step needs, and nothing else.",
    },
    crew: {
      job: "What job came in?", q: "Who shares it out?", who: ["Your code, always the same", "A model, after reading it"], done: "Done", wasted: "Nobody needed it", missing: "Nobody did it",
      short: (n: number): string => `${n === 1 ? "1 task was" : `${n} tasks were`} left undone. The list was written before seeing the job.`, over: (n: number): string => `Nothing is missing, but you paid for ${n === 1 ? "1 task" : `${n} tasks`} that ${n === 1 ? "wasn't" : "weren't"} needed.`, luck: "This time the fixed list was right. If it's always like this, you don't need a model to share it out.", right: "What was needed, no more and no less. It read the job first.",
    },
    rounds: { q: "How does the editor explain it?", draft: (n: number): string => `Draft ${n}`, letters: (n: number): string => `It has ${n} letters`, editor: "The editor says", go: "Correct it", more: "It doesn't pass yet.", pass: (n: number): string => `It passes on draft ${n}. Stop here.`, over: (n: number): string => `That's the limit, and it still doesn't pass. Hand in the best one, draft ${n}, not the last one.` },
    replan: {
      plan: "The plan", log: "What gets done", go: "Do the next step", start: "Follow it step by step.", good: "So far, so good.", q: "What do you do with the plan?", ways: { on: "Go on as if nothing", again: "Start from the beginning", change: "Change only what's left" }, twice: "Again", total: (n: number): string => `${n} steps in total.`,
      say: { on: "Everything after that came out wrong. The plan was old, and nobody looked at it.", again: "It came out right, but you repeated what was already done.", change: "It came out right, and what was done stayed done." },
    },
    notebook: {
      q: "What does it write down?", ways: { all: "Everything, as it is", facts: "Only the facts", last: "The facts, corrected" }, book: (n: number): string => `The notebook: ${n} notes`, later: "Months later, someone asks",
      buried: (n: number): string => `It has to look among ${n} notes, and it finds two that disagree. Some days it gets it right, and others it doesn't.`, clash: (n: number): string => `Shorter. But ${n} notes about the same thing disagree, and it doesn't know which one to believe.`, one: "A single note, and it's the one that counts. The old one was replaced.",
    },
    bridge: { q: "What do you tell both of them?", traits: ["The height", "How thick it is", "The railing"], drawn: (n: number): string => `A bridge built in two halves, with ${n} ${n === 1 ? "thing that doesn't" : "things that don't"} match`, none: "Each one did a good job. Together they don't work: each one decided on their own what nobody told them.", some: "Better. What you didn't say, each one keeps deciding on their own.", all: "Now it's one bridge. But you had to think of every detail, before starting." },
    crash: {
      save: "What does it write down?", saves: ["Nothing", "Each finished step"], pay: "How does it pay?", pays: ["It just pays", "With a payment number"], done: "Done", ran: "Steps done, counting the repeated ones", paid: "Times it paid", times: (n: number): string => `${n}`, next: "Do the next step", cut: "Pull the plug",
      go: "Go on. When you want, pull the plug.", zero: "Everything went off, and it remembers nothing. Back to the first step.", back: (n: number): string => `It went off just before writing down the last step. It goes back to step ${n}, and does it again.`, twice: "It paid twice! The first payment did go through, but it didn't get to write it down.", fine: "It finished, in spite of the power cut.", quiet: "It finished, and nothing went wrong. Try again, pulling the plug right after paying.",
    },
    screen: { cell: (x: number, y: number, what: string): string => `Column ${x}, row ${y}: ${what}`, nothing: "nothing", seen: "Pictures it had to look at", start: "Press the right square.", next: "The screen changed: a new picture. And now?", empty: "There's nothing there. Another picture, and you try again.", wrong: (x: string): string => `You pressed “${x}”. That wasn't it. Another picture, and you try again.` },
    odds: {
      rate: "How often does one step work?", steps: "How many steps?", check: "A check after each step?", no: "No check", yes: "Check and one more try",
      say: (n: number): string => `${n} of 100 reach the end.`,
    },
    clock: {
      q: "In what order?", line: "One after another", once: "All at once", limit: (n: number, u: string): string => `At once, ${n} ${u} at most`, cut: "cut", total: (n: number, u: string): string => `You wait ${n} ${u}.`,
      sum: "It's the sum of all of them.", slowest: (x: string): string => `That's what the slowest one takes: ${x}.`, missing: (x: string): string => `But you're missing one: ${x}.`,
    },
    vote: {
      q: "How many have to warn?", any: "One is enough", most: "Most of them", all: "All of them", quiet: "Nobody warned", warn: (x: string[]): string => `Warned: ${x.join(", ")}`,
      caught: "Didn't pass, and it was bad", fuss: "Didn't pass, and it was fine", missed: "Passed, and it was bad", fine: "Passed, and it was fine",
      say: (got: number, bad: number, fuss: number): string => `It catches ${got} of ${bad} problems, with ${fuss === 0 ? "no false alarms" : fuss === 1 ? "1 false alarm" : `${fuss} false alarms`}.`,
    },
    plugs: {
      size: "What do you connect?", of: (a: number, b: number): string => `${a} apps, ${b} systems`, how: "How?", pairs: "One per pair", shared: "With MCP",
      say: (n: number): string => `${n} connectors to build.`, times: (a: number, b: number): string => `${a} × ${b}: one for each pair.`, sum: (a: number, b: number): string => `${a} + ${b}: one for each app and each system.`,
    },
    load: {
      cards: "How many cards?", n: (n: number): string => `${n}`, model: "How is the model saved?", each: "And each person's memory?",
      drawn: (n: number, m: number, a: number, f: number): string => `${n === 1 ? "1 card" : `${n} cards`}: ${m} GB of model, ${a} GB set aside, ${f} GB free`,
      aside: (n: number): string => `Set aside: ${n} GB`, whole: (n: number): string => `The model: ${n} GB`, free: (n: number): string => `Free, for the people: ${n} GB`,
      no: (n: number): string => `The model doesn't fit: ${n} GB short.`, people: (n: number): string => `Room for ${n} people at once.`, enough: (n: number): string => `You needed ${n}: it's enough.`, short: (n: number): string => `You needed ${n}: it isn't enough.`,
    },
    ride: {
      q: "How do they get on?", bus: "Like a bus: all together", metro: "Like the subway: each at their own pace", drawn: (n: number): string => `${n} seats, with the time going to the right`, at: (seat: number, a: number, b: number): string => `seat ${seat}, from step ${a} to step ${b}`,
      end: "Steps until the last one is done", used: "Seats doing something useful", slow: (x: string, n: number): string => `${x} waited ${n} steps to get on, because the bus doesn't leave until everyone has finished.`, quick: (x: string, n: number): string => `As soon as someone gets off, the next one gets on. ${x} waited ${n} steps.`,
    },
    seating: {
      line: (x: string): string => `The groups that arrive: ${x}.`, q: "How do you seat them?", big: (n: number): string => `A table for ${n} for each group, just in case`, small: (n: number): string => `Tables for ${n}, added as needed`,
      drawn: (g: number, u: number, i: number): string => `${g} groups sitting down, ${u} chairs with someone and ${i} reserved and empty`, used: "Chairs with someone", idle: "Reserved and empty", of: (a: number, b: number): string => `${a} of ${b}`,
      out: (a: number, b: number): string => `${a} groups got in, and ${b} are outside. And there are empty chairs!`, all: (n: number): string => `All ${n} groups got in. The room is the same one.`,
    },
    ledger: {
      q: "How do you add it up?", ways: ["All of it written on the desk", "Piece by piece"], drawn: (n: number, x: string): string => `${n} numbers on the desk; each row adds up to ${x} so far`, desk: "Numbers on the desk at once", next: "Next piece", again: "Again",
      whole: (n: number): string => `The totals are on the right. But you needed room for ${n} numbers.`, start: "The desk is empty, and the totals are at zero.", gone: "You add this piece to the totals and erase it. You won't need it again.", same: "The totals came out the same, number by number. And the desk was never full.",
    },
    picture: {
      q: "How much do you spend on each dot?", bits: (n: number): string => `${n} ${n === 1 ? "bit" : "bits"}`, drawn: (n: number): string => `A landscape with a sun, hills and a sign, in ${n} shades`, size: "The file", bytes: (n: number): string => `${n} bytes`, shades: (n: number): string => `${n} shades.`,
      fine: "Look for the letters on the sign: 24h.", nearly: "Half the size. The sky has some bands, but the letters are still there.", lost: "You still know it's a landscape. But the sign no longer says anything.",
    },
    rulers: {
      bits: "How many bits for each number?", n: (n: number): string => `${n} bits`, ruler: "How do you measure them?", rulers: ["One ruler for all", "One for each group of four"], was: "The number", saved: "What's saved", back: "What comes back",
      dead: (n: number): string => `${n === 1 ? "1 number was" : `${n} numbers were`} left at zero: erased.`, good: "None was left at zero, and all of them come back close.", top: (n: number): string => `With this many bits you can only save whole numbers from −${n} to ${n}.`,
    },
    guess: {
      q: "How many words does the helper guess?", n: (n: number): string => (n ? `${n}` : "None"), blank: "(blank page)", own: "Written by the big model", kept: "Guessed by the helper", turns: "Turns of the big model", thrown: "Guesses thrown away", next: "Next turn", again: "Start again", start: "Each turn of the big model takes the same, whether it checks a lot or a little.",
      alone: "One turn, one word.", good: (n: number): string => `It got ${n === 1 ? "the only one" : `all ${n}`} right, and the big model added one more.`, miss: (a: string, b: string, n: number): string => `The helper said “${a}”. The big model writes “${b}”, and throws away ${n === 1 ? "that guess" : `that guess and what came after it (${n})`}.`,
      end: (w: number, t: number): string => (w === t ? `Done: ${w} words, ${t} turns.` : `Done: ${w} words in ${t} turns. The text is the same as without the helper.`),
    },
    rush: {
      q: "What makes you open another kitchen?", watch: { chef: "How hot the cook is", queue: "The people waiting", clock: "The clock: you open early" }, warm: "How long does a kitchen take to heat up?", min: (n: number): string => `${n} min`, chart: "People waiting, minute by minute", drawn: (n: number): string => `At the worst moment, ${n} people waiting`,
      from: "minute 1", to: (n: number): string => `minute ${n}`, worst: (n: number): string => `Up to ${n} people waiting.`, nobody: "Nobody waits.", chef: "The cook looks calm, so nobody opens anything. And the line keeps growing.", late: "You reacted right away, but the kitchen took long to heat up. The line is still there at the end.", soon: (n: number): string => `You reacted right away, and the line is gone at minute ${n}.`, clock: "You know that this happens every Monday. When they arrive, it's already hot.",
    },
    resend: {
      q: "What do you send again?", ways: { new: "Everything, with new numbers", same: "Everything, with the same numbers", gaps: "Only what's missing, with its number" }, back: { ok: "Came back fine", error: "Came back with an error", none: "Didn't come back" }, rows: (n: number): string => (n === 1 ? "1 row" : `${n} rows`), twice: "Items you pay for twice",
      start: (n: number): string => `${n} are missing. What do you do?`, double: (n: number): string => `Nobody knew they were the same ones: now ${n} are repeated in the table.`, paid: (n: number): string => `The table came out right: the same number falls in the same row. But you paid for ${n} again for nothing.`, right: "The table came out right, and you only paid for what was missing.",
    },
    triage: {
      q: "Who sees them?", doors: { large: "The specialist, all of them", small: "The nurse, all of them", sure: "The nurse, and passes it on if unsure", check: "The nurse, and someone checks the result" }, by: { small: "Seen by the nurse.", large: "Seen by the specialist.", both: "First the nurse, then the specialist." }, wrong: "And the answer was wrong.",
      cost: "Cost", bad: "Badly answered", of: (a: number, b: number): string => `${a} of ${b}`,
      say: { large: "All of them right, and it's the most expensive way.", small: "Almost free. But the hard ones come out wrong.", sure: "Cheaper, but there are people who are wrong and very sure of themselves.", check: "The hard ones pay twice, and even so it's far cheaper. Here the check catches everything; in real life, you have to measure it." },
    },
    binder: {
      saved: "The question that's saved", answer: "Its answer", q: "How alike do they have to be?", cut: (n: number): string => `${n} or more`, right: "The same question: answered at once", wrong: "Another question! It gets an answer that isn't its own", new: "It's sent to the model",
      say: (a: number, b: number, c: number): string => `${a} answered at once and well, ${b} badly, and ${c} sent to the model.`,
    },
    quota: {
      q: "What limit does each team have?", none: "None", calls: (n: number): string => `${n} calls a minute`, tokens: (n: number): string => `${n}k tokens a minute`, room: (n: number): string => `What everyone shares: ${n}k tokens a minute`, drawn: (x: string): string => `Thousands of tokens used. ${x}`, of: (a: number, b: number): string => `${a} of ${b} calls`,
      free: "First come, first served.", still: "The first team makes few calls, so the limit doesn't even touch it. But they're huge.", cut: (x: string[]): string => `Left without room: ${x.join(", ")}.`, right: "The one who sends huge things reaches its own limit. The others don't even notice.",
    },
    inspect: {
      q: "Is the room ready for the next guest?", yes: "Ready", no: "Not ready", rule: "The rule", and: "and", compare: "Compare with the others", write: "Agree on a rule, and try again", of: (a: number, b: number): string => `${a} of ${b}`,
      start: (n: number, all: number): string => (n ? `${n} of ${all} rooms checked.` : "Decide what you think. Nobody has given you a rule."), pair: (a: string, b: string): string => `${a} and ${b} agree`, you: (x: string): string => `You agree with ${x}`, both: (x: string, v: string): string => `${x}: ${v}.`,
      bad: "Nobody is careless. They just understand “ready” in different ways.", good: "The same people, and other rooms. The only new thing is a rule.",
    },
    highlight: {
      notes: "The museum's sheet", said: "The assistant said", q: "Which line says so?", line: (n: number): string => `Line ${n}`, nowhere: "None of them", start: "Look for it on the sheet, even if you already know the answer.", no: "Not that one. Read it again.",
      found: (n: number): string => `Yes: it comes from line ${n}.`, lost: "The sheet doesn't say it. The assistant added it on its own.", from: (n: number): string => `Line ${n}.`, none: "No line says it.", share: "Sentences with a line behind them", of: (a: number, b: number): string => `${a} of ${b}`,
      score: (a: number, b: number): string => `${Math.round((100 * a) / b)}% is backed.`, end: "Backed and true aren't the same thing: look at the last two.",
    },
    streak: {
      q: "How many times do you try each task?", n: (n: number): string => (n === 1 ? "Once" : `${n} times`), drawn: (n: number, k: number): string => `${n} tasks, tried ${k === 1 ? "once" : `${k} times`} each`, always: "Tasks that never failed", of: (a: number, b: number): string => `${a} of ${b}`,
      one: (a: number, b: number): string => `${a} of ${b}. It looks ready to go out.`, some: (a: number, b: number, k: number): string => `Now only ${a} of ${b} went right all ${k} times.`, all: (a: number, b: number, k: number): string => `The same agent, and only ${a} of ${b} went right all ${k} times. Each try fails just 1 in 10.`,
    },
    peek: {
      drawn: (d: number, x: string, out: boolean): string => `Day ${d}: sign B is ${x} points ahead, ${out ? "outside" : "inside"} the area of luck`, from: "day 1", to: (n: number): string => `day ${n}`, area: "The area of luck: it can happen even if they're the same",
      lead: (d: number, x: number): string => `Day ${d}: B sells ${Math.abs(x).toFixed(1)} points ${x < 0 ? "less" : "more"}.`, next: "Next day", stop: "Stop: B wins", inside: "It's inside the area: it could be luck.", out: "It's outside the area! It looks real. Do you stop here?",
      stopped: (d: number): string => `You stopped on day ${d} and changed every sign. But I lied to you: A and B are the same sign.`, last: "The lead has melted away. And I lied to you: A and B are the same sign.",
      cafes: (n: number): string => `${n} cafés do the same, with two signs that are identical. When do they look?`, daily: "Every day, and stop at the first lead", once: "Only on the last day", won: (a: number, b: number): string => `${a} of ${b} announce a winner.`, many: "And none of them has one. If you look every day, luck has many chances to fool you.", few: "Luck still fools a few: about 1 in 20. That's the price you accepted.",
    },
    league: { q: "Which test do you look at?" },
    gate: {
      by: "What do you look at?", mean: "The average", group: "Each group", slack: "How much may it lose?", points: (n: number): string => (n ? `Up to ${n} points` : "Nothing"), average: "Average", slipped: "Got in, and it breaks something", fine: "Got in, and it's fine", caught: "Stopped, and just in time", stopped: "Stopped, and it was fine",
      good: "No bad one gets in, and no good one is left outside.", say: (a: number, b: number): string => `${a === 1 ? "1 bad one gets in" : `${a} bad ones get in`}, and ${b === 1 ? "1 good one is" : `${b} good ones are`} left outside.`, hidden: "The average hides them: one group sinks and the others go up.",
    },
    pages: {
      q: "How do you keep the recipe?", ways: ["One sheet: erase and write", "A new page for each change"], page: (n: number): string => `Page ${n}`, sheet: "The sheet on the wall", use: "in use", start: "This is the recipe that works. But everyone in the kitchen has ideas.", change: "Someone changes something", undo: "Go back to the one before",
    },
    tally: {
      q: "What do they add up?", votes: (n: number): string => (n === 1 ? "1 friend" : `${n} friends`), first: "One friend says so. Do you believe it?", ask: "Ask another friend", so: (a: number, n: number, x: string): string => `${a} of ${n} say ${x}.`,
      end: (a: number, n: number, x: string, right: string): string => (x === right ? `${a} of ${n} say ${x}, and it was ${right}.` : `${a} of ${n} say ${x}, but it was ${right}.`),
    },
    tune: {
      start: (n: number, all: number): string => `There are ${all} ways to make it. Taste ${n}, and look for the best one.`, best: (n: number, x: string): string => `The best so far: ${n} points (${x}).`, left: (n: number): string => (n === 1 ? "You can taste 1 more." : `You can taste ${n} more.`), done: (n: number): string => `You're full, and ${n} are left to taste.`, go: "Let the machine try them all",
      machine: (n: number): string => `Your best one had ${n}. The machine didn't get tired.`, who: "Who tastes it?", me: "You, as always", them: "30 new guests", other: (x: string, n: number): string => `They prefer another one: ${x} (${n} points).`, lost: (a: number, b: number): string => `The one that won with you went from ${a} to ${b}. It was made for your taste only.`,
    },
    sift: {
      q: "Out of 200 people, how many are hiding something?", nobody: "Nobody", drawn: (a: number, b: number, c: number): string => `200 people: ${a} beeps that are right, ${b} false alarms and ${c} that got away`, caught: (n: number): string => `Beeped, and it was right: ${n}`, alarms: (n: number): string => `Beeped for nothing: ${n}`, missed: (n: number): string => `Got away: ${n}`,
      beeps: "How many it beeps at", truth: "How many are really hiding something", none: (n: number): string => `Nobody is hiding anything, and it beeps ${n} times.`, more: (a: number, b: number): string => `Of ${b} beeps, ${a} are for nothing. If you count beeps, you think there are more than there are.`, less: "Now it's the other way round: more get away than false alarms go off.",
    },
    curve: {
      q: "Which curve do you draw?", bends: ["The same time for all", "A straight line", "One that touches every dot"], drawn: (a: number, b: number): string => `${a} deliveries as dots${b ? `, and ${b} new ones as squares` : ""}, with the curve you chose`, near: "near", far: "far",
      off: ["It misses the ones you knew by", "It misses the new ones by"], min: (v: number): string => `${v < 0.05 ? 0 : v.toFixed(1)} min`, start: "Each dot is one of last week's deliveries: how far it was, and how long it took. Choose a curve.", go: "Bring this week's deliveries",
      notes: ["It doesn't even look at the distance. It misses the old ones and the new ones.", "It doesn't touch every dot, but it understood the idea: further away, later.", "It learned last week by heart, even its accidents. With new ones, it gets lost."],
    },
    downhill: {
      q: "How long is your stride?", strides: ["Tiny", "Normal", "Huge"], drawn: (n: number, open: boolean): string => `A valley ${open ? "without fog" : "in the fog"}, after ${n} steps`, step: "Take a step", n: (n: number): string => (n === 1 ? "1 step" : `${n} steps`),
      start: "You only see the ground under your feet. It slopes: you know which way is down.", feel: (right: boolean, worse: boolean): string => (worse ? "You jumped over the valley, and now you're higher up!" : `The slope says: go ${right ? "left" : "right"}. And it's less steep than before.`),
      home: (n: number): string => `You're at the bottom, in ${n} steps. And you never saw the whole valley.`, lost: (n: number): string => `In ${n} jumps you've left the map. Each one took you higher.`, slow: (n: number): string => `${n} steps, and you're still not even halfway. You'd get there, but tomorrow.`,
    },
    nights: {
      practice: "The 20 questions you repeat", exam: "New questions", drawn: (n: number, a: number, b: number): string => `Night ${n}: ${a} on the questions you repeat, ${b} on new ones`, night: (n: number): string => `Night ${n}`, more: "Study another night", stop: "Stop here",
      start: "Two marks out of 100 each night. Which one do you look at?", up: "You're still learning: the new ones go up too.", down: "The ones you repeat go up, and the new ones go down. A bad night, or are you learning them by heart?", right: (n: number): string => `Night ${n}: it was the best one!`, off: (n: number, a: number, k: number, b: number): string => `On night ${n} you had ${a} on the new ones. The best was night ${k}, with ${b}.`,
      why: "From there on, you only learned those 20 questions by heart. That's why you keep a copy of the best night.",
    },
    fences: {
      sheep: "Sheep", wolf: "Wolf", q: "Which fences do you put up?", fence: (n: number): string => `Fence ${n}`, drawn: (a: number, b: number): string => `The field with ${a} sheep and ${b} wolves inside`, start: "Leave the sheep inside and the wolves outside. The fences are straight.",
      state: (a: number, b: number): string => `${a === 1 ? "There's 1 wolf inside" : `There are ${a} wolves inside`}${b ? `, and ${b} sheep outside` : ""}.`, done: (n: number): string => `Done, with ${n} fences! None of them could do it alone.`,
    },
    boost: {
      says: (a: number, b: number): string => `you say $${a}, it's $${b}`, off: "You're off by, on average", q: "What do you ask about, to correct?", start: (n: number): string => `You start by saying the same for all of them: $${n}, the average.`, after: (x: string, a: number, b: number): string => `“${x}” took you from $${a} to $${b}.${b >= a - 1 ? " It hardly helps now: try another one." : ""}`,
      done: (n: number, off: number): string => `With ${n} small corrections, you're only off by $${off}.`, many: "Let the machine make 20 more", n: (n: number): string => (n === 1 ? "1 correction" : `${n} corrections`),
    },
    clues: {
      q: "Which clues do you use?", old: "With last month's orders", now: "With an order that comes in now", of: (n: number): string => `${n} of 100`, start: "With no clues, it's like tossing a coin. Choose the ones that help.", late: "Careful: you don't have that clue yet.", done: "That's the best you can do with what you know when the order comes in.",
    },
    umbrella: {
      bag: "What are you carrying today?", q: "When do you take the umbrella?", from: (n: number): string => `With ${n}% or more`, says: (n: number): string => `It said ${n}%`, rained: (a: number, b: number): string => `it rained on ${a} of ${b} days`, with: "with umbrella", without: "without", rain: "It rained",
      extra: "Days carrying it for nothing", soaked: "Days you got soaked", cost: "Total nuisance", points: (n: number): string => `${n} points`, best: (n: number): string => (n === 1 ? "That's the best cut, if getting wet bothers you as much as carrying it." : `That's the best cut, if getting wet is ${n} times worse than carrying it.`),
      wet: (n: number, c: number): string => `You got soaked on ${n} days${c > 1 ? `, and each one hurts ${c} times as much` : ""}. Try a lower number.`, heavy: (n: number): string => `You carried it ${n} times for nothing. Try a higher number.`,
    },
    duel: {
      q: "Which one do you like more?", end: "Your list", list: "What's in order so far", start: "You don't have to give marks. Just choose.", so: (n: number): string => `There are already ${n} in order.`, done: (n: number): string => `With ${n} questions, all five are in order.`, why: "Would it have been as easy to give each one a mark out of 100?", n: (n: number): string => (n === 1 ? "1 question" : `${n} questions`),
    },
    shelf: {
      seen: (n: number): string => `${n} of 100 see it`, sold: (n: number): string => `${n} sold`, total: (n: number): string => `Sold in week ${n}, for every 100 people`, start: "Top to bottom: from eye level to the floor. How do you order them next week?", sales: "The best sellers first", fair: "The most bought by those who saw it",
      same: "Exactly the same order. What was on top sold more because it was on top.", better: (n: number): string => `Now ${n} are sold.`, why: "People's favorites were on the floor, where almost nobody looked.", kept: "It stays the same, and now it's true: the best ones are on top.",
    },
    stalls: {
      start: (n: number): string => `You have ${n} lunches, and you don't know any of the three. Where do you go?`, never: "you haven't been", tally: (a: number, b: number): string => `${a} good of ${b}`, truth: (n: number): string => `really: ${n} of 100`, good: "It was good!", bad: "Not a good day.",
      end: (a: number, b: number): string => `${a} good lunches of ${b}.`, why: "Always going to the best one was impossible: to know which one it was, you had to try the others.", you: "You", even: "Going the same to all three", machine: "The machine, on average", always: "If you'd known from day one",
    },
    stencil: {
      q: "Which stencil do you slide over it?", photo: "The photo", map: "Where it lights up", found: (n: number): string => (n === 1 ? "It lights up in 1 place." : `It lights up in ${n} places.`), move: "Move the drawing", back: "Move it back", still: "The drawing moved, and the same stencil found it again. It didn't have to learn anything.",
    },
    party: {
      drawn: (n: number): string => `Photos and words, after ${n} rounds`, start: "Four photos and four words, all mixed up. Each line joins a photo with its word.", going: "Each photo moves closer to its word, and away from the others.", round: "Another round", end: "Now each photo is next to its word. Look for something that nobody had written:", q: "What are you looking for?",
      found: (x: string): string => `The closest photo is ${x}.`, why: "Nobody put a label on it: it's enough to look at which one is nearest.",
    },
    develop: {
      q: "What do you ask for?", any: "Nothing", steps: "In how many steps?", n: (n: number): string => (n === 1 ? "1 step" : `${n} steps`), noise: (n: number): string => `Dots, after removing noise ${n} times`, start: "This is pure noise, like a TV with no signal. There's no drawing hidden in it.", going: "It removes a bit of noise, looks again, and corrects.", clean: "Remove noise", other: "Start from other noise",
      is: (x: string): string => `Out came: ${x.toLowerCase()}.`, free: "You didn't ask for anything: with other noise, another one may come out.", asked: "With the same noise, but asking for something, it goes that way.", blur: "It's a blur.", mix: "In a single step it can't decide, so it draws the average of all the ones it knows.",
    },
    upkeep: {
      lamp: "The light: green. It answers in a tenth of a second.", year: "How often it's right, month by month", month: (n: number, v: number | null): string => (v === null ? `Month ${n}: you don't know` : `Month ${n}: right ${v} times of 100`),
      start: "It's just been put to work. The light is green. Now let the months go by.", quiet: "The light is still green. Nobody has complained. How is it doing? You don't know.", fine: (v: number): string => `It's right ${v} times of 100. All good, for now.`, worse: (v: number): string => `It's right ${v} times of 100! And the light is still green.`, taught: "It has just studied what happened lately. Like new.",
      kept: (v: number, n: number): string => `It was right ${v} times of 100, on average, and you taught it again ${n === 1 ? "once" : `${n} times`}.`, left: (v: number, z: number): string => `It was right ${v} times of 100, on average, and ended the year at ${z}.`, how: "You looked now and then, and you didn't wait for someone to complain.", why: "The light was green all year: it only says that it answers, not that it's right.",
      next: "Next month", look: "Look at how it's doing", teach: "Teach it again", at: (a: number, b: number): string => `Month ${a} of ${b}`,
    },
    asof: {
      q: (n: number): string => `It's minute ${n}. What does the board say?`, drawn: (x: string, n: number): string => `The match, with its scores: ${x}. You're at minute ${n}`, start: "The gray part hasn't happened yet, even if you can see it here.", right: (n: number): string => `That's it: it was the last one written, at minute ${n}.`,
      future: "You're reading the future!", later: (a: number, b: number): string => `That goal came at minute ${a}, and it's only minute ${b}.`, past: (n: number): string => `That one was already old: there was another goal at minute ${n}.`, over: "Three moments", done: (a: number, b: number): string => `${a} of ${b} right.`, why: "The rule is always the same: the last thing that was written before that moment.", n: (a: number, b: number): string => `${a} of ${b}`,
    },
    twins: {
      q: "Which clue do you check?", how: "How do you compare?", mean: "The averages", rows: "Order by order", order: "Order", average: "Average", study: "It studied", live: "It gets now", alike: "The averages are the same. Is that enough?", differ: (a: number, b: number): string => `They don't match in ${a} of ${b} orders.`, same: "The same number in every order.",
      blame: "It's this one", no: "This one matches in every order. Try another one.", found: (x: string): string => `It was “${x}”.`,
    },
    shift: {
      week: (n: number): string => `Week ${n}`, was: "Last year", now: "This week", of: (a: number, b: number): string => `${a} → ${b}`, q: "Is it the same public as last year?", levels: ["The same", "It's changing", "It's another one"], start: "Of every 100 people who come in. Every week is a bit different: when is it too much?", is: (v: string): string => `The number is ${v}.`,
      notes: ["Below 0.1 it's just the usual ups and downs.", "Between 0.1 and 0.25 something is moving. Take a look.", "Above 0.25 it's no longer the same public. The model studied another one."], next: "Next week", n: (a: number, b: number): string => `${a} of ${b}`,
    },
    labels: {
      q: (n: number): string => `What do you write on each box? You have room for ${n} things.`, start: "You make soup every week and freeze it. In a month, all the boxes will look the same.", shut: "Close the freezer", done: (a: number, b: number): string => `You can answer ${a} of ${b}.`, all: "Everything you need to go back, to do it again and to know what broke.", some: "The rest isn't written anywhere, and nobody remembers it.", n: (a: number, b: number): string => `${a} of ${b}`,
    },
    bake: {
      sugar: "Sugar", time: "In the oven", bake: "Bake it", cake: "Cake", recipe: "Recipe", flour: "Flour", mark: "Mark", bags: ["old bag", "new bag"], start: (n: number): string => `You have ${n} tries to find the best cake. You write everything down.`, got: (v: number): string => `It got ${v} out of 100. Change something, and try again.`, repeat: (v: number): string => `Your best cake got ${v}. Tomorrow you have guests: make the same one.`, twice: "Make the best one again",
      odd: (a: number, b: number): string => `The same recipe, and it got ${b} instead of ${a}!`, why: "The bag of flour had run out, and you opened another one. That wasn't in your notes, because nobody had chosen it.", n: (a: number, b: number): string => `${a} of ${b}`,
    },
    dials: {
      q: (n: number): string => `Which ${n} do you put in?`, start: "You can't look at everything. In a month, four things are going to go wrong.", run: "Start the month", day: (n: number, x: string): string => `Day ${n}, thanks to “${x}”`, never: (n: number): string => `Nobody noticed it in ${n} days`, blind: (n: number): string => `${n} days without knowing, adding up the four.`, best: "It can't be done better with three: one for the service, one for the data and one for the business.", more: "It can be done with fewer. Change one of them.", n: (a: number, b: number): string => `${a} of ${b}`,
    },
    counter: {
      item: (x: string, n: number): string => `${x} (${n} people)`, ways: ["Before opening", "When they ask", "Half and half"], happy: "People who leave happy", thrown: "What you throw away", of: (a: number, b: number): string => `${a} of ${b}`, start: "Now you make everything before opening. Change one thing at a time, and look at the two bars.", best: "That's the best day you can have.", why: "What's the same for everyone, beforehand. What's different for each person, when they ask. And almost everything else, half and half.",
    },
    feed: {
      q: "Which one do you watch?", end: "Your page, after six videos", start: "A new app, and it doesn't know you. Choose the one you like the most.", going: "The page has changed a bit, to look like you. Choose again.", again: "The same app, but the last place is always for something else.", left: (a: number, b: number): string => (a === 1 ? `There's only 1 topic left, of ${b}.` : `There are ${a} topics on the page, of ${b}.`),
      never: (x: string): string => `And you never saw anything about ${x}. The app doesn't know whether you like it, because it never showed it to you.`, opened: "And you've seen all of them at some point. One place was enough for that.", with: "Leave one place for something else", without: "Without that place", n: (a: number, b: number): string => `${a} of ${b} videos`,
    },
    pipes: {
      q: "Where do you put the only filter?", none: "Nowhere", filter: "filter", dirty: "with mud", clean: "clean", start: "One of the two rivers brings mud when it rains.", rain: "It rains", hit: (a: number, b: number): string => (a === 0 ? "No house gets mud." : a === b ? `Mud in all ${b} houses.` : `Mud in ${a} of ${b} houses.`), alone: "Whatever comes in at the top gets to everyone.",
    },
    offices: {
      q: "The line goes down for three customers. What do the offices do?", call: "Never sell without calling", own: "Sell with their own list",
      asks: (at: number, seat: number): string => `Office ${at}: seat ${seat}`, down: "no phone",
      sold: "sold", taken: "already taken", no: "“come back later”", twice: "sold twice",
      start: "The offices call each other before each sale. Choose what happens without a phone.",
      none: (n: number): string => `${n} customers left without a ticket.`, slow: "But no seat was sold twice: the two lists always say the same.",
      double: (n: number): string => (n === 1 ? "One seat now has two owners." : `${n} seats now have two owners.`), fast: "But nobody had to wait. When the phone came back, the lists matched again.",
    },
    mirrors: {
      q: "Which copy do you look at?", ways: ["Any of them", "Always the same one", "The one I wrote to", "Send only when all have it"],
      second: (n: number): string => `Second ${n}`, copy: (n: number): string => `copy ${n}`, seen: "there it is", not: "it isn't there",
      notes: (late: number): string[] => [
        "It's there, it's gone, it's back. Nobody deleted anything: each time you ask a different copy.",
        "It takes a moment to show up. But once it's there, it never goes away again.",
        "You always see what you wrote. Other people may still have to wait.",
        `Everyone sees it from the first second. But the “send” button kept you waiting ${late} seconds.`,
      ],
    },
    heirs: {
      q: "When do you tell the customer “noted”?", ways: ["As soon as I write it", "When one copy has it", "When both copies have it"], main: "Your notebook", copy: (x: string): string => `${x}'s copy`,
      order: "New order", burn: "The notebook burns", takes: (n: number): string => `Each order takes ${n} s.`, hint: "Take a few orders, then burn the notebook.",
      lost: (n: number): string => (n ? `${n} orders are lost.` : "No order is lost."),
      after: ["You had told those customers “noted”, and nobody else had written them down.", "The copy you waited for has every one of them. It becomes the new notebook.", "Both copies have every one of them. But each order was slow."],
    },
    drawers: {
      q: "How do you share out the orders?", ways: ["By day", "By customer", "Shuffled"], then: "What do you need now?", of: (x: string): string => `All of ${x}'s orders`, on: (x: string): string => `The orders from ${x}`, today: "To write down today's orders",
      drawer: (n: number): string => `Drawer ${n}`, open: (k: number, n: number): string => (k === 1 ? "You open one drawer." : `You open ${k} of the ${n} drawers.`), go: (k: number): string => (k === 1 ? "They all go into one drawer." : `They go into ${k} drawers.`),
      hot: "Everyone lines up in front of it, while the other drawers have nothing to do.", even: "The work is shared out.", one: "Everything you want is together.", all: "What you want could be in any of them, so you look in every one.",
      big: (x: string, n: number, of: number): string => `But look how full it is: ${x} alone fills it with ${n} of the ${of} orders.`,
    },
    round: {
      q: "Who serves each guest?", count: "By counting: 1, 2, 3, 1, 2, 3…", round: "The next waiter around the table", waiter: "waiter", guest: "guest, with the number of their waiter", changed: "changed waiter",
      drawn: (g: number, w: number, m: number): string => `A round table with ${g} guests and ${w} waiters. ${m} guests changed waiter.`,
      start: { count: "You count the guests one by one and give each of them a number.", round: "From each guest, go clockwise: the first waiter you meet serves them." },
      add: "A new waiter arrives", moved: (n: number, of: number): string => `${n} of the ${of} guests change waiter.`, chaos: "Almost the whole table has to start again with somebody who doesn't know their order.", calm: "Only the ones just before the new waiter. Nobody else notices.",
    },
    council: {
      q: "How many are in the group?", who: "A storm cuts the building in two. Who is on the other side?", nobody: "nobody", can: "can decide", cannot: (k: number, need: number): string => `can't decide: they are ${k}, and it takes ${need}`,
      start: (need: number, n: number): string => `With ${n} in the group, a decision takes ${need} votes. Send somebody to the other side.`,
      one: "Only one side can decide.", tie: "Neither side can decide, so everyone waits.", stands: (n: number, k: number): string => `A group of ${n} can go on without ${k === 1 ? "one of them" : `${k} of them`}.`,
    },
    closet: {
      q: "How do you keep the coats?", ticket: "By ticket number", list: "With a catalog", ask: "What do they ask you for?",
      look: "Coats you have to look at", of: (n: number, of: number): string => `${n} of ${of}`, leave: "Things to write for each new coat", notes: (n: number): string => String(n),
      direct: "With the number you go straight to it. Both ways are just as good.", everything: "A number doesn't tell you what the coat is like. You look at them one by one.", catalog: "The catalog says which ones. But somebody has to fill it in for every coat that comes in.",
    },
    tabs: {
      q: "Which tabs do you add to the notebook?", times: (n: number): string => (n === 1 ? "once a month" : `${n} times a month`), read: "Pages you turn in a month", written: "Lines you write in a month",
      start: (n: string): string => `With no tabs, every question means turning all the pages. And there are ${n} new lines a month.`, good: "This tab saves much more than it costs.", waste: (n: string): string => `This one saves almost nothing, and it's ${n} more lines to write every month.`, off: "Without it, that question means turning all the pages again.",
      best: "That's the best mix.", why: "Every tab you left saves more than it costs.",
    },
    statement: {
      q: "What do you keep?", only: "Only what's left", every: "Every movement", ask: "What do you want to know?", day: "Day", move: "Movement", left: "Left",
      unknown: "You can't tell.", gone: "Each new number erased the one before it.",
    },
    unwind: {
      later: "not yet", booked: (n: number): string => `booked, $${n} paid`, failed: (x: string): string => x, undone: "canceled", start: "Three bookings, in three different companies. Make them one at a time.", book: "Make the next booking", leave: "Leave it like this",
      broke: (n: number): string => `The trip can't happen, and you've already paid $${n}. What do you do?`, stuck: (n: number): string => `You've paid $${n} for a trip you can't take.`, nobody: "None of the companies knows about the others, so nobody will undo it for you.",
      retry: "The airline doesn't answer. Try again: a cancellation has to get done, however many times it takes.", clean: "Everything is canceled.", fee: (n: number): string => `It isn't as if nothing had happened: the airline kept $${n}. But nothing is left half done.`,
    },
    errand: {
      think: (n: number): string => `You think there are ${n} numbers to look up.`, count: (n: number): string => `You counted them: there are ${n}.`, one: "Look them up one by one", all: "Copy the whole phone book", about: (n: number): string => `about ${n} min`, took: (n: number): string => `it took ${n} min`,
      q: "What do you do?", start: "Choose the quickest way, with what you know.", first: "Count them first", good: "The quickest way.", why: "Same phone book and same rule. Only the count changed.",
      lucky: (n: number): string => `That was the quickest. But you couldn't know it: there were ${n}, not what you thought.`, were: (n: number): string => `There were ${n}!`, blind: "You chose well with what you believed. What was wrong was the count.", silly: "You knew it, and still went one by one.",
    },
    doors: {
      q: "Who takes care that you see only yours?", screen: "Each screen", table: "The table itself", open: (x: string): string => `You are the ${x}. Which screen do you open?`, of: (x: string): string => `of the ${x}`,
      leak: (n: number): string => `You're seeing ${n} rows that aren't yours.`, forgot: "Whoever made this screen forgot to filter.", held: "Only yours.", anyway: "This screen forgot to filter too. But the table hands over only what's yours.", fine: "Only yours: this screen remembered to filter.",
    },
    doorway: {
      q: "The corridor is busy. What does the painter do?", wait: "Stand in line until it's empty", quit: (n: number): string => `Give up after ${n} s, try again later`, at: (n: number): string => `${n} s`,
      start: (slow: number, from: number): string => `One person goes through every second. Somebody with boxes takes until second ${slow} to cross. At second ${from}, the painter needs the corridor empty.`,
      stuck: (n: number, s: number): string => `${n} people had to stop. The unluckiest one waited ${s} s.`, line: "Nobody can go past the painter, so everyone waits for the person with the boxes.", small: "Each try stops only a few, for a moment. In the end the painter gets it done.",
    },
    tray: {
      q: "Who decides what's on the counter?", mine: "I do", last: "The last ones they asked for", choose: (n: number): string => `Choose ${n} for the counter:`, orders: "The orders, one by one", near: "counter", far: "back room", open: "Open the shop",
      start: "What isn't on the counter has to be fetched from the back.", rule: "The counter starts empty. Whatever they ask for stays on it, and what nobody has asked for in the longest time goes back.",
      done: (a: number, b: number, s: string): string => `${a} of ${b} were on the counter. In all, ${s} seconds.`, none: (s: string): string => `With an empty counter it would be ${s}.`, lru: "You didn't have to guess anything. The first time is always slow, and then it learns by itself.",
    },
    rail: {
      q: "Where do you leave the orders?", rail: "On a rail", book: "In a book", orders: "Orders", next: "Next one", nothing: "nothing yet",
      start: "The kitchen and the accounts need the orders. Let them take some.", taken: "Whoever takes a ticket keeps it. In the kitchen that's ideal: nobody makes the same dish twice.", empty: "All five are taken, once each. But the accounts are missing the ones that the kitchen took.", kept: "Reading doesn't take anything away. Each one has their own bookmark, and goes at their own pace.", all: "All three have read all five. And tomorrow somebody new can start from number 1.",
    },
    presses: {
      q: "What does the message say?", ways: ["Just the amount", "A new number each time", "The same number every time"], phone: "Your phone", gets: (x: string): string => `${x} has received`, idle: "Nothing sent yet", sent: (n: number, id: string): string => `Send $${n}${id && `, payment ${id}`}`, lost: "no answer", ok: "done",
      start: (x: string, n: number): string => `You're going to send ${x} $${n}. The network is bad today.`, unsure: "Did it arrive, or not? From your phone you can't tell.", paid: (x: string, n: number): string => `${x} received $${n}.`, send: "Send", resend: "Send it again",
      notes: ["Each time you pressed was another payment. The money did arrive: what got lost was the answer.", "To the bank, a new number is a new payment. It's no use at all.", "The bank saw that it already had payment 812, and only repeated its answer. Now you can press without fear."],
    },
    redial: {
      q: "It's busy. When does everyone call back?", ways: ["Right away", "After 1, 2, 4, 8 minutes", "The same, but at random"], drawn: (n: string, m: number): string => `${n} calls in ${m} minutes`, minute: (n: number): string => `min ${n}`, can: (n: number): string => `line: ${n} a minute`, reached: "They got through", of: (a: number, b: number): string => `${a} of ${b}`, calls: "Calls in all",
      notes: ["They all call at once, all the time. The staff spend the day saying “it's busy”, and hardly serve anyone.", "They wait longer, but all of them wait the same. They come back together, in waves, and crash again.", "Each one comes back at a different moment. The wave comes apart, and there's room for everyone."],
    },
    refill: {
      left: (a: number, b: number): string => `Your card: ${a} of ${b} credits`, start: (n: number): string => `The card starts full, and gets ${n} credits every minute. Play as you like.`, full: "It's full. Waiting any longer doesn't add anything.", filled: (n: number): string => `${n} more credits.`, played: "Go ahead. While you have credits, you can play one after another.", broke: "You've spent it all at once. That's allowed: now you play at the pace it fills up.", no: "You don't have enough.", back: (n: number): string => `Come back in ${n} ${n === 1 ? "minute" : "minutes"}.`, play: (x: string, n: number): string => `${x} (${n})`, wait: "Wait a minute",
    },
    door: {
      q: "What do you do at the door?", all: "Let everyone in", limit: (n: number): string => `Only ${n} waiting`, before: "You're about to open", after: (n: number): string => `After ${n} minutes`, line: (n: number): string => `${n} waiting`, eaten: "Ate on time", wasted: "Dishes for people who had left", no: "“Sorry, we're full”",
      start: (a: number, b: number, m: number): string => `Every ${m} minutes ${a} people come, and you can cook for ${b}. After an hour of waiting, they leave.`, grows: "Everyone eats on time. But look at the line.", late: "The kitchen cooks for people who aren't there any more.", busy: "It's working flat out, and nobody eats.", lost: "Everyone came in. And since the line got this long, nobody has eaten.", calm: "Those who get in eat on time. The rest know it right away, and go somewhere else.", steady: "The kitchen has never stopped being useful. That's what you achieve by saying no.", next: (n: number): string => `${n} more minutes`,
    },
    lanes: {
      q: (a: number, b: number): string => `Cart ${a} of ${b}: which checkout?`, done: "All of them are in line", cart: (n: number): string => (n === 1 ? "minute at the checkout" : "minutes at the checkout"), lane: (n: number): string => `Checkout ${n}`, min: (n: number): string => `${n} min`, here: "This one", mine: "Your longest line", turns: "One to each, in turns", short: "Always the shortest line",
      start: "You're the one who directs people. Don't let any line get too long.", best: "It can't be done better.", why: "In turns, the three big carts end up in the same line. It counts carts, and doesn't look at what's inside.",
    },
    allowance: {
      spent: "Minutes of failures this month", of: (a: number, b: number): string => `${a} of ${b}`, week: (n: number): string => `Week ${n}`, nothing: "nothing new", min: (n: number): string => `${n} min`, over: "You've gone over.", broke: "Now it's time to fix things, not to launch.", done: (a: number, b: number): string => `You launched ${a} and had ${b} minutes left over.`, best: "It's the most you can launch without going over.", more: "One more would have fitted. Leftover minutes are no prize.", may: (n: number): string => `If you launch it, count on ${n} minutes of failures.`, launch: "Launch it", wait: "Leave it for later",
    },
    rewind: {
      q: "How are you prepared?", when: "What time is the fire?", kept: "Saved", lost: "Work lost", shut: "Shop shut", h: (n: number): string => (n === 0 ? "nothing" : n < 1 ? `${Math.round(n * 60)} min` : `${n} h`), cost: "Cost each month", a: (n: number): string => `$${n}`, drawn: (a: number, b: number): string => `${a} hours of work lost, and ${b} hours shut`,
    },
    cross: { seen: (a: number, b: number): string => `You've seen ${a} of ${b} combinations.` },
    panels: {
      q: "Where do you look?", views: ["The clock on the wall", "One delivery's path", "The courier's notes"], min: (n: number): string => `${n} min`, usual: (a: number, b: number): string => `${a} min (usually ${b})`,
      not: ["But it doesn't say where.", "But it doesn't say why.", "But without the other two, you wouldn't have known which notes to read."],
    },
    tank: {
      q: "How is the water shared?", ways: ["One tank for all", "One tank, with a limit each", "A tank for each flat"], day: "What day is it?", normal: "A normal day", of: (a: number, b: number): string => `${a} of ${b} liters`, costs: (n: number): string => `$${n} a month per flat.`, quiet: "Everyone has what they need.", dry: (n: number): string => `One neighbor drinks up the tank, and ${n} are left without enough.`, fair: "Everyone has their part guaranteed, and the one who asks for more gets what's left over.", alone: "What one does doesn't touch anybody else. But you pay for four tanks, and most of the time they're half empty.",
    },
    hold: {
      what: "What do you order?", q: "How do you find out it's ready?", ways: ["Stay on the line", "Call back every 10 s", "Leave your number"], open: "Line busy", asks: "Times you ask", knows: "You find out after", s: (n: number): string => (n < 60 ? `${n} s` : n % 60 ? `${Math.floor(n / 60)} min ${n % 60} s` : `${n / 60} min`), never: "you don't",
      cut: (n: number): string => `The line goes dead at ${n} seconds.`, again: "The cake was on its way, and you don't know. So you call and order another one.", fine: "Quick and simple. For something short, there's nothing better.", silly: "It was ready long before you asked.", asked: "It never goes dead. In exchange, almost every time they tell you “not yet”.", much: "It works, but for two seconds it's a lot of fuss.", called: "Nobody waits and nobody asks. But you need a number where they can call you.",
    },
    checkup: {
      station: "Station", asks: ["Busy?", "Line?", "Broken?"], look: "look", start: "Dishes are coming out late. Tap to look, and say which station is to blame.", q: "Who's to blame?", yes: (x: string, n: number): string => `${x}. You looked ${n} ${n === 1 ? "time" : "times"}.`, no: (x: string): string => `It isn't “${x}”.`, hint: "Being busy isn't bad: that's working. Look for where things are waiting.",
    },
    kiosk: {
      sign: "The sign at the entrance: “For cakes, go to an open stall that says CAKES”", right: "It says CAKES", wrong: "It says CAKES 2", open: "Open", shut: "Getting ready", gets: (n: number): string => `${n} ${n === 1 ? "customer" : "customers"}`, some: (n: number): string => (n === 1 ? "They all go to one stall." : `They're shared between ${n} stalls.`), nobody: "Nobody gets customers.", all: "All three say CAKES and are open.", miss: "The others may have the best cakes in town. The sign doesn't send anyone there.", quiet: "And there's no error anywhere: only an empty list.",
    },
    stock: {
      q: "Where are there copies?", ways: ["Only at the printer", "In a shop in each city", "And in a depot in between"], orders: "The orders, one by one", from: ["from the shop", "from the depot", "from the printer"], order: (x: string): string => `Order from ${x}`, trips: "Trips to the printer", of: (a: number, b: number): string => `${a} of ${b}`, wait: "Average wait", days: (n: number): string => `${n} ${n === 1 ? "day" : "days"}`,
      start: "Everyone wants the same book. Tap a city to order it, more than once.", all: "Each order starts at the printer. It's far away, and it does all the work.", first: "Nobody there had asked for it: it comes from the printer. The shop keeps a copy for whoever comes next.", shelf: "It was on the shelf. The printer doesn't even know.", depot: "The shop didn't have it, but the depot did: another city had already asked. The printer rests.",
    },
    upload: {
      q: "How do you send it?", whole: "All in one go", parts: (n: number): string => `In ${n} parts`, minute: "One more minute", drop: "The network drops", there: "Already there", sent: "Sent so far", of: (a: string, b: string): string => `${a} of ${b} MB`, mb: (a: string): string => `${a} MB`,
      start: (a: string, b: number): string => `A video of ${a} MB goes up from a bus, ${b} MB each minute. Cut the network whenever you like.`, going: "It's going up.", lucky: "The network dropped, and nothing was lost: that part had just arrived.", zero: "Back to zero.", one: "It was one single piece, and half a piece is no use.", lost: (a: string): string => `You lose ${a} MB.`, rest: "Only the part that was on its way. The others are already there.", end: "It has arrived.", cost: (a: string, b: string): string => `You sent ${a} MB, for a video of ${b}.`,
    },
    filing: {
      q: "How do you file them?", place: "Each one in its place", first: "In a tray first", tray: "Tray", empty: "empty", pack: (n: number): string => `Pack ${n}`, cabinet: "Cabinet, in order", trips: "Trips to the cabinet", places: "Places to look for one paper", again: "Papers copied again", next: (n: number): string => `File paper ${n}`, join: "Join the packs",
      start: (n: number): string => `${n} papers arrive in any order. The cabinet is at the end of the corridor.`, each: "One trip for each paper. In return, there's only one place to look for it.", pile: (n: number): string => `The tray is right here. When it has ${n} papers, you sort them and take them all together.`, many: (a: number, b: number): string => `Only ${a} trips. But a paper may be in any of the ${b} packs.`, merged: (n: number): string => `There's one place to look again. The price: all ${n} papers were copied once more.`,
    },
    lamps: {
      drawn: (a: number, b: number): string => `${a} of ${b} lamps are on`, write: "People who come to the party", add: (x: string): string => `${x} is coming`, ask: "Somebody's at the door. Are they on the list?", is: (x: string): string => `${x}?`,
      start: "The list has no names. Each guest turns on two lamps, always the same two. Add a few, and then ask.", names: (n: number): string => `${n} ${n === 1 ? "guest" : "guests"} on the list, and not one name written down. Now ask about somebody.`, no: (x: string): string => `${x}: no, for sure.`, none: "All the lamps are off: nobody has been added.", off: "One of those two lamps is off. If they were on the list, it would be on.", maybe: (x: string): string => `${x}: maybe.`, right: "Both lamps are on, and it's true: they're on the list. It never forgets a guest.", wrong: "Both lamps are on, but other people turned them on! It's wrong this time. That's why it says “maybe”.",
    },
    watches: {
      watch: (x: string): string => `${x}'s watch`, right: "Right", fast: (n: number): string => `${n} minutes fast`, q: "How do you sort the messages?", time: "By the time on each one", count: "By a number: the last one you saw, plus one", nth: (n: number): string => `no. ${n}`,
      wrong: "Some answers come before the question.", why: (x: string): string => `${x} wrote first, but that watch puts a later time.`, number: "Nobody looks at the time. If you answer number 1, yours is number 2, whatever your watch says.", fine: "It makes sense, because both watches agree. Now make one run fast.",
    },
    rumor: {
      size: "How many people work here?", q: "How does the news travel?", calls: "One person calls everyone", tells: (n: number): string => `Everyone tells ${n} others`, of: (a: number, b: number): string => `${a} of ${b}`, know: "They know", minutes: "Minutes", next: "One more minute", jump: "To the end",
      start: "One person knows that the office closes early today. Each call takes a minute.", slow: (n: number): string => `One call a minute. This is going to take ${n} minutes.`, spreads: "Those who know tell others, at random. The next minute there are many more telling it.", end: (n: number): string => `Everyone knows after ${n} minutes.`, ill: "And if that person gets ill, nobody hears a thing.", nobody: "Nobody was in charge. Try it with ten times more people: it hardly takes any longer.",
    },
    pen: {
      nap: (x: string): string => `${x} falls asleep for…`, min: (n: number): string => `${n} minutes`, q: "What does the notebook accept?", any: "Whatever is written", looks: "Only the highest pen so far", at: (n: number): string => `min ${n}`,
      takes: (x: string, n: number, k: number): string => `${x} borrows a pen for ${n} minutes: number ${k}.`, sleeps: (x: string): string => `${x} falls asleep halfway through the sum.`, next: (x: string, k: number): string => `Time's up. Now it's lent to ${x}: number ${k}.`, puts: (x: string, n: number): string => `${x} writes: “total, $${n}”.`, wakes: (x: string, n: number): string => `${x} wakes up, thinks no time has passed, and writes: “total, $${n}”.`, no: (a: number, b: number): string => `The notebook: “Pen ${a}? I've already seen ${b}. No.”`, back: (x: string, n: number): string => `${x} wakes up, writes “total, $${n}” and gives the pen back.`, reads: (x: string, k: number, a: number, b: number): string => `${x} gets pen ${k}, reads the $${a}, and writes: “total, $${b}”.`,
      says: "At the end the notebook says", gone: (x: string): string => `${x}'s work is gone.`, why: (x: string): string => `And ${x} hasn't cheated: when you're asleep you can't tell that your time is up.`, stays: "The late one stays out. You can't stop someone from waking up late; the notebook can say no.", fine: (x: string): string => `${x} woke up in time, so nothing happens. Now try a longer nap.`,
    },
    tunnel: {
      q: "In which minute do you count each one?", arrives: "When it reaches you", happened: "When it was sent", wait: "How long do you wait for the late ones?", min: (n: number): string => (n === 0 ? "Not at all" : `${n} min`), of: (a: number, b: number): string => `${a} counted, ${b} real`,
      crowd: (x: string): string => `At ${x} it looks like a crowd.`, train: "It's a train coming out of a tunnel: its phones send everything together. The minutes before look empty.", missed: (n: number): string => `${n} are missing.`, closed: "They arrived when their minute was already closed.", all: "Every minute is right.", price: (n: number): string => `The price: you know each one ${n} minutes later.`,
    },
    mailbox: {
      q: "How do you find out?", every: (n: number): string => `I go down every ${n} minutes`, bell: "They ring the bell", drawn: (a: number, b: number): string => `${a} parcels and ${b} trips in an hour`, at: (n: number): string => `min ${n}`, parcel: "a parcel arrives", trip: "you go down", trips: "Trips down", empty: "Trips for nothing", longest: "Longest a parcel waits", min: (n: number): string => `${n} min`,
      seldom: "Few trips. But a parcel can be downstairs for a long time and you don't know.", often: "You find out soon, and almost every trip is for nothing.", rings: "One trip for each parcel, just in time. In return, somebody has to put in a bell and keep it working.",
    },
    nearby: {
      where: "Where are you?", q: "Which pizzerias do you measure?", ways: ["All of them", "Those in my square", "My square and the ones around it"], drawn: (a: number, b: number): string => `A map with ${b} pizzerias, ${a} of them measured`, me: "you", found: "the closest you found", closer: "one that's closer", measured: "Distances you measure", of: (a: number, b: number): string => `${a} of ${b}`, nearest: "The closest you found", none: "none", m: (n: number): string => `${n} m`,
      all: "You can't go wrong, and you've measured the whole city for one pizza.", across: (n: number): string => `There was one ${n} m away.`, line: "It's just across the line, in the next square, and you didn't look there.", around: "You measure a few, and the line no longer matters.", lucky: "Very few to measure, and it's right. Now move next to the line.",
    },
    badges: {
      q: "What does the door look at?", ways: ["That you have a card", "That your card opens this door", "And the desk says it's still good"], who: "Who", in: "gets in", out: "no", wrong: (n: number): string => (n === 0 ? "Everyone goes where they should." : n === 1 ? "One gets in where they shouldn't." : `${n} times somebody gets in where they shouldn't.`),
      notes: ["Knowing who somebody is doesn't tell you what they may do.", "One of them stopped working here this morning. But their card still says yes, and the door asks nobody.", "The price: the door calls the desk every time it opens."],
    },
    cipher: {
      key: (n: number): string => `Key: ${n}`, less: "A smaller key", more: "A bigger key", write: "You write", travels: "What everyone sees", with: (n: number): string => `With key ${n} it says`, steal: "Somebody finds the paper", next: "Try the next key",
      start: "Each letter moves as many places as the key says. Leo knows the key, and moves them back.", no: "That doesn't mean anything.", found: (n: number): string => `They read it on try number ${n}.`, why: "There are only 25 keys. Knowing how it's done isn't the problem: the problem is having so few keys.",
    },
    rollout: {
      which: "Which new recipe do you try?", q: "Who gets it first?", everyone: "Everyone at once", few: (n: number): string => `${n} of every 100`, drawn: (a: string, b: string, c: number): string => `${a} of ${b} people have tried it, and ${c} complain`, dot: (n: number): string => `Each square is ${n} people. Red: they complain.`, now: "Complaints", always: "With the usual recipe there would be",
      start: (n: string): string => `Tonight ${n} people are having dinner. You don't know if the new recipe is any good.`, serve: (n: number): string => (n === 100 ? "Give it to everyone" : `Give it to ${n} of every 100`), back: "Go back to the old one", many: (a: number, b: number): string => `${a} complaints, when there would normally be ${b}. What do you do?`, go: "The same complaints as always. You can go on.", stopped: "You stopped it in time.", only: (a: string, b: string): string => `${a} people had a bad dinner, out of ${b}.`, nothing: "There was nothing wrong with it.", same: "The complaints were the usual ones. Compare before you go back.", sick: (n: string): string => `${n} people had a bad dinner.`, late: "The recipe is the same. What changes is how many had tried it when you found out.", out: "It's out, and it went well.", happy: "Going little by little cost you nothing.",
    },
    maze: {
      q: "Who looks for the way?", alone: "You, on your own", group: "A group that splits up", minutes: "Minutes", long: "Length of the way found", steps: (n: number): string => `${n} steps`, next: "One more minute", jump: "To the end", drawn: (n: number, path: number): string => `A maze seen from above. ${n} squares walked${path ? `, and a way of ${path} steps` : ""}`,
      start: { alone: "From A to B, one square a minute. You always go on to the end of the corridor, and come back if there's no way out.", group: "At every fork the group splits up, and everybody moves at the same time." }, deep: "On you go, into the maze.", back: "It was a dead end. You walk back to the last fork.", wave: (n: number): string => `They've been everywhere that's ${n} ${n === 1 ? "step" : "steps"} from A, or less.`,
      found: (n: number): string => `A way of ${n} steps.`, longer: (n: number): string => `You got out, but it isn't the shortest: there's one of ${n}. You took the first one you found.`, shortest: "And it has to be the shortest: they'd already been everywhere that's closer.",
    },
    dress: {
      q: "Which rules are there?", usual: "The usual ones", order: "What you've got on, in order", left: "What's left", ready: "ready", waits: (n: number): string => (n === 1 ? "waits for 1 thing" : `waits for ${n} things`),
      start: "Tap what you put on first. Each thing says how many others it's waiting for.", no: (x: string): string => `${x}: not yet.`, first: (x: string): string => `First: ${x}.`, less: (x: string): string => `${x}: on. Look at who has one thing less to wait for.`, end: "All dressed.", other: "There are other orders that work too. Try another one.", stuck: "You're stuck.", loop: (x: string): string => `Each of these is waiting for another one: ${x}. There's no order that works, and it isn't your fault.`,
    },
    captains: {
      q: "When two teams join, who follows whom?", any: "The first team follows the second", small: "The smaller team follows the bigger one", drawn: "Who follows whom, from the captains down", captain: "captain", follows: (x: string): string => `follows ${x}`, teams: "Teams", far: "The farthest anyone is from the captain", steps: (n: number): string => (n === 1 ? "1 step" : `${n} steps`),
      join: (a: string, b: string): string => `Join ${a}'s team and ${b}'s`, joined: (a: string, b: string): string => `${a} and ${b} are on the same team now. Only one captain has changed: nobody else had to be told.`, ask: (x: string): string => `Ask ${x} who the captain is`,
      start: "Eight people, eight teams of one. Everybody is their own captain.", chain: "A long line. The one at the bottom has to ask all the way up.", flat: "The same people and the same joins, and everybody is close to the captain.", took: (x: string, n: number): string => `${x} took ${n} ${n === 1 ? "step" : "steps"}.`, learnt: "And everybody who was asked on the way now follows the captain directly. Ask again.", now: "It only cost a lot the first time.",
    },
    journey: {
      drawn: (x: string): string => `A map with the price of each stretch. The trip goes through ${x}`, paid: "You've paid", start: (a: string, b: string): string => `Get from ${a} to ${b} for as little as you can. Choose where to go first.`, at: (x: string): string => `You're at ${x}. Where to now?`, go: (x: string, n: number): string => `To ${x}, $${n}`, nowhere: "There's nowhere new to go from here. Try again.",
      right: "That's the cheapest one.", how: "Did you look at the whole map? With six places you can. With a million, you need a method.", there: (n: number): string => `You've arrived, but there's a trip for $${n}.`, tempt: "The cheapest first ticket, or the fewest stops, can cost you more in the end.", show: "Show me", seen: (x: string): string => `${x}.`,
    },
    stairs: {
      ways: "Ways you've found", drawn: (a: number, b: number): string => `You're on step ${a} of ${b}`, start: (n: number): string => `${n} steps, and you go up one or two at a time. Go up, and then go up in another way.`, at: (n: number): string => (n === 1 ? "1 step to go." : `${n} steps to go.`), jump: (n: number): string => (n === 1 ? "Up 1 step" : "Up 2 steps"), one: (n: number): string => `You're at the top. ${n} ${n === 1 ? "way is" : "ways are"} missing.`, twice: "You're at the top, but you'd already gone up like that. Try another way.",
      all: (n: number): string => `That's all of them: ${n}.`, more: "With 10 steps there would be 89. You don't want to do that by hand.",
    },
    coins: {
      q: "Which coins are there?", left: "Still to give", given: "The coins you've given", coin: (n: number): string => `${n}¢`, you: "You", big: (x: string): string => `Always the biggest: ${x}`, best: "The fewest there can be", n: (n: number): string => (n === 1 ? "1 coin" : `${n} coins`),
      start: (n: number): string => `Give ${n}¢ with as few coins as you can.`, go: "And the next one?", great: "It can't be done with fewer.", fewer: (n: number): string => `It can be done with ${n}.`, works: "And with these coins, “always the biggest one” gets it right.", fails: "And “always the biggest one” gets it wrong here. One coin less, and the rule no longer works.",
    },
    cats: {
      floor: "The floor, seen from above", cell: (r: number, c: number, has: boolean): string => `Row ${r}, column ${c}${has ? ": a cat" : ""}`, seated: "Cats in place", of: (a: number, b: number): string => `${a} of ${b}`, moves: "Moves you've made",
      start: (n: number): string => `Tap a square to put a cat there. There are ${n} cats. They see along rows, columns and diagonals.`, fine: (n: number): string => `They're calm. ${n} to go.`, see: (n: number): string => (n === 1 ? "Two of them see each other." : `${n} pairs see each other.`), undo: "Take away the last one, and try it somewhere else.", won: "Nobody sees anybody.", ways: (n: number): string => `There are only ${n} ways to do it. If you got stuck and took one away, you've already used the method.`,
    },
    contacts: {
      q: "How does the phone look?", list: "It reads the whole list", drawers: "Drawers, one for each letter", typed: "You've typed", names: "Your contacts", read: "Names it has read", opened: "Drawers it has opened", start: "Look for Carmen. Tap the letters one by one.", again: (n: number): string => `It has read all ${n} names again, to see which ones still fit.`, inside: (x: string): string => `Inside the drawer “${x}” there's only what starts like that. The rest wasn't even looked at.`, one: (x: string): string => `Only ${x} is left.`, slow: (n: number): string => `With ${n} names it doesn't matter. With ten million, it reads ten million for each letter.`, fast: "One drawer for each letter. With ten million names, it would be the same number.",
    },
    shelfful: {
      q: "What helps you?", ways: ["Only the order on the shelf", "Only a list", "Both things"], shelf: "The shelf, from the last one used to the oldest", now: "Things you look at, this time", sum: (n: number): string => `In total, for ${n} ${n === 1 ? "book" : "books"}`, take: (x: string): string => `I need ${x}`, out: (x: string): string => `${x} leaves.`, start: (n: number): string => `There's room for ${n} books within reach. When another one comes in, the one you haven't used for the longest leaves.`,
      pile: "It's easy to see who leaves: the one at the end. But to find a book you go along the shelf one by one.", known: "The list says where the book is, and when you used it. You look once.", oldest: "But to know which is the oldest, you had to read the whole list.", both: "The list says where it is, and the order says who leaves. One look, always.",
    },
    fridays: {
      q: "What have you got for dinner?", have: (x: string[]): string => (x.length === 1 ? x[0] : `…and ${x.at(-1)!.toLowerCase()}`), tried: "Have you ever tried the other plans?", no: "No, never", yes: "Yes, last month", drawn: (a: number, b: number): string => `Dinner on ${a} of ${b} Fridays. Each number says which plan it came from`, dinner: "Fridays with dinner", of: (a: number, b: number): string => `${a} of ${b}`, next: "Another Friday", jump: "All the Fridays",
      start: (x: string): string => `Every Friday some friends come over. Your plan: ${x.toLowerCase()}.`, usual: "The usual one answers. Dinner as always.", plan: (x: string): string => `The usual one fails tonight. Dinner comes from here: ${x.toLowerCase()}.`, none: "Nobody has dinner tonight.",
      end: (n: number): string => (n ? `${n} ${n === 1 ? "Friday" : "Fridays"} without dinner.` : "Dinner every Friday."), one: "It fails only now and then, but on those nights you have nothing else.", untried: "The plan was there, but the first time you needed it, it didn't work: they no longer came to your area. It's better to find out on a Tuesday.", some: "Better. Some nights both fail at once.", all: "Not always the best pizza, but nobody has gone hungry.",
    },
    helper: {
      q: "What do you give them to pay with?", list: "Your list. Somebody has written two lines on it", paid: "paid", refused: "refused", lost: "Money gone on things that aren't yours", start: "Somebody does the shopping for you. On the way, a stranger writes two more lines on your list.", first: "Go to the first shop", next: "Next line", yours: "It's yours, and it goes through.", fooled: "You didn't ask for that. They read it on the list, and they could pay for it.", tooMuch: "It's more than the card allows.", notHere: "The shop looks at your paper: that isn't on it.",
      gone: (n: number): string => `You've lost $${n.toLocaleString("en-US")}.`, safe: "You've lost nothing.", wallet: "They're honest. But whoever writes on the list now decides about all your money.", limit: "The limit stops the big one, and lets the small one through.", only: "The list can say whatever it likes. What counts is what the paper lets them do, and the shop checks it.",
    },
    mise: {
      q: "What do you leave ready? Tap one or more.", ready: ["Whole plates", "Sauces", "Chopped vegetables"], orders: "The orders, in the order they come in", from: ["the plate was ready", "the sauce was ready", "the vegetables were chopped", "from the beginning"], total: "Cooking time in all",
      none: "Everything from the beginning, every time. Leave something ready.", plates: "Almost nothing to do, but only if somebody orders exactly the same dish again.", sauce: "The sauce works for more than one dish. It saves less each time, and it's useful more often.", chopped: "It's useful for every order, but there's still a lot left to do.", two: "Each order starts from the most finished thing there is.", saved: (n: number): string => `${n} minutes less.`, all: "First you look for the plate, then the sauce, then the vegetables. You only do what's missing.",
    },
    newCook: {
      q: "What do you look at?", mean: "The average mark", each: "Dish by dish", old: "The cook who's leaving", now: "The new one", dishes: "The same dishes, made by the new cook", right: "good", told: "What you've asked for:", write: (x: string): string => `Ask: ${x}`,
      better: "The new one gets a better mark. Do you change today? Look at it dish by dish first.", done: "Now the average is good, and so is each dish.", bad: (n: number): string => (n === 1 ? "One dish has gone wrong." : `${n} dishes have gone wrong.`), hidden: "The average hid it: the other dishes are so good that they make up for it. Ask for what you're missing.", more: "One less. Go on.", spoilt: "You've put one right, and another one that was fine has gone wrong. That's why you taste them all again.", all: "All of them are right.", end: "It took three notes and three tastings. Now you can start with a few tables.",
    },
    wheel: {
      q: "What do you fix each month?", guess: "What the cook thinks", notes: "What gets the most complaints", causes: "Why people leave unhappy", diners: "People this month", unhappy: "They leave unhappy", next: "Another month", start: "100 people come, and 30 leave unhappy. Nobody has asked them why.", startNotes: "Now you write down what each person complains about. The number says how many of every 100.", month: (n: number, x: string): string => `Month ${n}: you fix ${x}. Those who leave happy come back, and bring others.`,
      end: (n: number): string => `${n} people a month.`, late: (n: number): string => `You've fixed everything, but the worst thing came last. With notes there would be ${n}.`, early: (n: number): string => `The same five things fixed, in a better order. Without notes there would be ${n}.`,
    },
    sketches: {
      q: "What do you keep at hand?", photos: "The real photos", rough: "Black-and-white sketches", fetch: "Then, how many real photos do you go and get?", zero: "None", few: (n: number): string => `The best ${n}`, yours: "Yours", room: "Room they take up", read: "Real photos you look at", pick: (n: number): string => `The most alike: photo ${n}.`, exact: "And it's right. But you need room for all the photos.", wrong: (n: number): string => `They take up almost nothing, but it's wrong: it was photo ${n}. From so far away, several look the same.`, close: (n: number): string => `Still wrong: photo ${n} isn't among them yet.`, right: "Right, with 3% of the room. The sketches choose a few, and the real photos decide.",
    },
    pocket: {
      right: "Right answers", of: (a: number, b: number): string => `${a} of ${b}`, cost: "What the calls cost", pocket: "Calculator", call: "Call the expert", start: "You've got a calculator in your pocket. And a phone number: somebody who knows a lot, and charges $1 per question.", tunnel: "There's no signal here. Nobody answers.", hard: "The calculator can't do that. You're left without an answer.", secret: "Right, but now somebody else knows about it.", worth: "It's worth the dollar: nobody works that out with a calculator.", many: (n: number): string => `Right. But that's ${n} questions: $${n}.`, needless: "Right, but you've paid for something you had in your pocket.", noLine: "Right, and with no signal.", quick: "Right, at once and for nothing.",
      end: (a: number, b: number): string => `${a} of ${b} right.`, perfect: "All of them right, and you only paid when you had to.", again: "Try to get them all right and pay as little as you can.", both: "It wasn't one or the other. It was knowing which question is for which.",
    },
    building: {
      q: "Where do they check which flat you're from? Tap one or more.", visits: "What people ask for today", own: "it's theirs, and they get it", leak: "it isn't theirs, and they get it", stopped: "it isn't theirs: no", leaks: "Things given to another flat",
      start: "Nobody checks anything. Those who ask for what's theirs get it. So do the others.", left: (n: number): string => `${n} still ${n === 1 ? "gets" : "get"} through, at a counter where nobody looks. One is enough.`, safe: "Nobody gets another flat's things.", all: "And nobody had to behave well for it: every counter checks the same card.",
    },
    house: {
      q: "Try to get into your own house. Where?", fixed: "You've mended what you found", in: "you got in", shut: "closed", tried: "Places you've tried", holes: "Ways in you've found", of: (a: number, b: number): string => `${a} of ${b}`, mend: "Mend what I've found", paint: "Have the house painted",
      start: "You always go in through the front door, with your key, and it works. Now think like somebody with no key.", no: "Closed. Go on: a thief won't stop at the first one either.", way: "You got in without a key. Make a note of it.", ready: (n: number): string => (n ? `You've tried everything, and there were ${n} ways in.` : "Everything is closed."), missed: (n: number): string => `Mended. But ${n === 1 ? "there's another way in" : `there are ${n} more ways in`} that you haven't found: you didn't try everything.`, good: "All mended. You could stop here, couldn't you?", again: "The painters have finished. They only came to paint. What do you try?",
      back: "It's open again!", why: "They left it like that to let the paint dry. That's why the whole list is tried again after every change, even a small one.",
    },
    jars: {
      q: "Do you write down where each jar comes from?", no: "No", yes: "Yes, on every dish", call: (x: string): string => `The phone rings: “The jars from lot ${x} are bad. Don't serve them.”`, throw: "Which dishes do you throw away?", lot: (x: string): string => `lot ${x}`, open: "Open the restaurant", guess: "You've made eight dishes with jars, and you don't know which jar went into each one. Choose.", know: "Each dish says which lot it's from. Choose.",
      ill: "Dishes that make people ill", wasted: "Good dishes in the bin", sick: (n: number): string => `${n} bad ${n === 1 ? "dish has" : "dishes have"} been served.`, why: "With no notes you can only guess, or throw everything away.", nobody: "Nobody has fallen ill.", dear: (n: number): string => `But you've thrown away ${n} good ${n === 1 ? "dish" : "dishes"}, just in case.`, exact: "And you've only thrown away the bad ones. It took you a minute.",
    },
    thumbs: {
      q: "Who gives the reward?", you: "You", guests: "The customers, with tips", rule: "A written rule: “tell the truth, kindly”", reward: "Two answers. Which one do you reward?", start: "A new waiter wants to learn, and repeats whatever gets a reward.", more: (n: number): string => `Noted. ${n} more.`, truth: "Rewards for telling the truth", please: "Rewards for pleasing", of: (a: number, b: number): string => `${a} of ${b}`, fresh: "And now something new:", waiter: "The waiter answers:",
      good: "You rewarded the truth more often, and that's what was learned. You never said anything about this case.", bad: "You rewarded what sounded nice. The lesson was to please, even where it does harm.", tips: "People tip more when they're told what they want to hear. Nobody meant to teach anybody to lie.", written: "The rule decides every time in the same way. It can be read, discussed and changed in a minute.",
    },
    entrance: {
      q: "How high up do you put the sensor?", look: "What do you look at?", all: "Everybody together", each: "Each group", everybody: "The door opens for them", cats: "Times it opens for a cat, each day", of: (a: number, b: number): string => `${a} of ${b}`,
      fine: (n: number): string => `It opens for ${n} of every 100 people. Good enough, isn't it? Look at each group.`, better: (n: number): string => `${n} of every 100. Much better. Now look at each group.`, top: "It opens for everybody. And for all the cats too.", fails: (x: string[]): string => `It works badly for: ${x.join(" and ")}. The total didn't say so: there are few of them.`, almost: "Each group is close to the best one, and it hardly ever opens for nobody. It isn't perfect: that has to be written down.", every: "It opens for everybody, and the price is cats. Whether it's worth it is for a person to decide, not the sensor.",
    },
    uses: { tool: "Your tool", use: "What you use it for", steps: "From less to more", tiers: ["Nothing special", "Say that it's AI", "Prove that it's safe", "Forbidden"], same: "You've changed the tool, and the step is the same. The law looks at what you use it for." },
    inspector: {
      q: "How do you keep your notes?", asks: "What the inspector asks", nothing: "You can't show it.", proof: "Things you can show", minutes: "What it costs you each day", of: (a: number, b: number): string => `${a} of ${b}`, first: "Let the inspector in", next: "Next question", start: "Your kitchen is clean, and you know it. But the inspector only counts what you can show.", good: "Written down, with a date. Next.", bad: "It may well be true. But it isn't written anywhere.", end: (a: number, b: number): string => `You can show ${a} of ${b}.`,
      memory: "Doing things well isn't enough: somebody from outside has to be able to see it.", notebook: "Much better. It takes time every day, and on a busy day you forget.", alone: "The notes write themselves while you work. Nobody has to remember.",
    },
    crayon: {
      q: "Where do you let them paint?", anywhere: "Anywhere", open: "In the bedroom, with the door open", closed: "In the bedroom, with the door closed", before: "Do you take out what's valuable from the bedroom first?", no: "No", yes: "Yes", drawn: (a: number, b: number): string => `A flat seen from above: ${a} of ${b} squares painted`, outside: "Squares painted outside the bedroom", lost: "Ruined", none: "nothing", go: "Give them the crayon", jump: "An hour later",
      start: "A small child, a crayon, and your flat seen from above. They don't mean any harm. They'll paint whatever is in front of them.", going: "They're having a great time.", all: "They got everywhere. Telling them “be careful” doesn't help.", leak: "They found the door. One way out is enough.", inside: "The rest of the flat is fine. But you'd left something valuable inside.", good: "They painted all they wanted, and nothing happened.", why: "You didn't have to trust them. You chose the place, and what was in it.",
    },
    spot: {
      q: "Do you keep a mark of each sign?", no: "No", yes: "Yes, four letters", monday: "Monday. Four helpers, each with a long sign.", thursday: "Thursday. One of the four signs has changed. Which one?", this: "This one", pass: "Let them in, and wait until Thursday", read: "On your screen you only see how each one begins. They look good to you.", photo: "The four letters come from the whole sign. If a single comma changes, they change.", which: "They begin the same way as on Monday. You can only guess.", look: "Compare Monday's four letters with today's.", right: "That's the one.", wrong: (x: string): string => `It was ${x}.`, luck: "It was luck: the change is at the end, where nobody looks. But your assistant does read it, all of it.", seal: "The four letters gave it away without reading anything. Until somebody looks at it again, it doesn't come in.",
    },
    trivia: {
      q: "With the money for books, you get", team: (f: number, b: number): string => `${f} friends, ${b} books each`, nights: "How many nights do you play?", misses: "Misses in 100 questions", books: "Books", dinners: "Dinners (everybody eats)",
      many: "Lots of heads, but they've read very little.", best: "The best balance: the fewest misses.", more: "Now think about the dinners: how many nights are you going to play?", little: "Few heads, and well read. Only 2 more misses.", dear: (n: number): string => `$${n.toLocaleString("en-US")} in all. The books were $360: what you're paying for is the dinners.`, few: "If you play a lot, the small team that has read a lot wins.", why: "It misses 2 more, and it costs far less every night.",
    },
    repairs: {
      q: "Things that come in at once", who: "Who gets each one?", same: "The same two as always", share: "They're shared out", desks: "The eight desks", idle: "waiting", load: (n: number): string => (n === 1 ? "1 thing" : `${n} things`), time: "Until everything's mended", rent: "Desks you pay rent for", used: "The time that they're busy", of: (a: number, b: number): string => `${a} of ${b}`,
      one: (n: number): string => `One thing, two experts. The other ${n} wait, and you pay for their desks too.`, queue: (n: number): string => `Two with a queue, and ${n} waiting. You have eight experts, and you use two.`, better: "Everybody's got something to do.", great: "Sixteen things, and nobody waits.", why: "Each one only had two experts. That's how a big shop works at the price of a small one, if there's enough work.",
    },
    salt: {
      q: "How far can the cook go?", free: "As far as they like", near: "Never far from the original recipe", pinches: (n: number): string => `${n} ${n === 1 ? "pinch" : "pinches"} of extra salt`, critic: "The critic's mark", diners: "The customers' mark", cook: "Cook to please the critic more",
      start: "The critic has seen what customers like. It noticed that a bit more salt is better. The cook only sees the critic's mark.", better: "It goes up for both.", peak: "It's never been better for the customers.", worse: "The critic is happier. The customers aren't.", stop: "The cook wants to go on, but the recipe won't allow it.", ruined: "10 from the critic, and nobody eats it.", fooled: "The cook didn't learn to cook better. It learned what fools the critic.", good: "It stopped where it was good.", why: "The critic gives a lower mark, and the customers a higher one. The customers are who matter.",
    },
    drafts: {
      q: "Which pairs do you show?", yes: "This one:", no: "Not this one:", show: "Show this pair", shown: "Shown", next: "The next letter:", warm: "Friendly", long: "Long", a: "a lot", little: "a little", start: "The writer is cold and brief. Show pairs, and look at what's learned.",
      good: "Friendly and short. That's what you wanted.", why: "In your pairs, the good one was friendlier, and not longer.", wordy: "Friendly… and endless. You never said “longer”. But the ones you liked were longer too.", cold: "Longer, and still cold.", brief: "Brief, but still cold. More examples are missing.",
    },
    attempts: {
      q: "Which exercise do you practice? Each one, eight times.", done: "It can do all of them.", skill: "What it has learned", rounds: "Times you've practiced", of: (a: number, b: number): string => `${a} of ${b}`, came: (n: number): string => `${n} of 8 came out right`, start: "Nobody explains anything. There's only a sheet with the answers: right or wrong.",
      learned: "Some came out and others didn't. It looks at what the good ones had, and does more of that.", easy: "All eight right. There's nothing to compare: it learns nothing.", hard: "All eight wrong. There's nothing to compare: it learns nothing.", end: (n: number): string => `Done in ${n} rounds.`, why: "What's useful changes as it learns: what used to be too hard starts to come out sometimes.",
    },
    album: {
      q: "What do you take out before starting?", copy: "The repeated ones", near: "The almost identical ones", bad: "The blurry or wrong ones", exam: "The ones in Friday's exam", cards: (n: number): string => `${n} cards in the box`, time: "Time to go through them", mark: "Mark in Friday's exam", knows: "What the child really knows",
      start: "The box is as it came. Look at the two marks: they aren't the same.", lies: "The mark is higher than what the child knows. Some of the questions had already been seen, with the answer.", harm: "The two marks agree. But a wrong card teaches the wrong thing.", twice: "Nothing wrong in it. But some are still repeated, and they take time.", done: "5 cards, 10 minutes, and the child knows more than with 12.", why: "You didn't look for more cards. You took out the ones that got in the way.",
    },
    piano: {
      q: "What do you practice each day?", only: "Only the new piece", keep: "One day in five, the old ones", pace: "How hard?", hard: "Very hard", gentle: "Gently", look: "What do you listen to?", new: "Only the new piece", all: "Everything", fresh: "The new piece", old: "The ones you already knew",
      start: "You know ten classical pieces very well. In ten days you have to play a new one.", day: (n: number, all: number): string => `Day ${n} of ${all}.`, next: "Another day", jump: "All ten days", great: "It sounds very good! Now listen to everything.", lost: (x: number): string => `The old ones have dropped from 9 to ${x.toFixed(1)}.`, why: "Nobody told you to forget them. You just stopped playing them.", less: "Less than practicing very hard, but they've dropped.", both: "The new one sounds good, and the old ones are still there.", price: "The new one could've been a bit better. It's a good swap.", slow: "The new one is slower to learn. It depends on how much hurry you're in.",
    },
    abroad: {
      q: "What do you do before you start?", tasks: "What you need there", can: "you can", cannot: "you can't", done: "Things you can do", time: "What it takes", of: (a: number, b: number): string => `${a} of ${b}`, weeks: (n: number): string => (n === 1 ? "1 week" : `${n} weeks`),
      start: "You're going to work in another country. Try each thing, and then two together.", some: "It helps with some things. Try adding another.", cheap: "4 of 5, in 2 weeks.", why: "For almost everybody, that's enough. The joke can wait.", year: "You speak like them. But you don't know what's opening today, or where you read it.", every: "You can do everything.", move: "And if next year you're sent to another country, that year starts again.",
    },
    flashcards: {
      q: "“This shelf yes, that shelf no.” Which one do you put as “no”?", asks: "What customers ask for", right: "Sent to the right shelf", of: (a: number, b: number): string => `${a} of ${b}`, wrong: (a: string, b: string): string => `sent to ${a}; it was ${b}`,
      start: "Somebody starts today in a shop that sells everything. They guess by how the words sound.", same: "The same as before. Nobody would have gone to that shelf: the card teaches nothing.", good: "The shelf it's easy to mix up with.", why: "That's the doubt people really have, and it's what a card should clear up.", worse: "Worse than without cards. On some, the “no” shelf was good too, and now it's avoided.",
    },
    tables: {
      q: "How many tables?", how: "What does each table have?", copy: "A copy of the whole puzzle", share: "One part of the puzzle", drawn: (n: number, x: number): string => `${n} ${n === 1 ? "table" : "tables"}, ${x} pieces on each`, each: "Pieces on each table", of: (a: number, b: number): string => `${a}, and ${b} fit`,
      one: (a: number, b: number): string => `The puzzle has ${a} pieces, and ${b} fit on the table. They fall off.`, copies: "More tables, more people… and on each one the same pieces still fall off.", tight: (n: number): string => `It fits, with room for ${n}. But you also have to put your hands somewhere.`, good: (n: number): string => `It fits, with room for ${n}.`, why: "The price: now you have to ask other tables for pieces all the time.",
    },
    coats: {
      q: "Where does each coat's number come from?", luck: "Each person invents one", one: "One notebook for the two of them", books: "A block of 100 tickets each", rail: (n: number): string => `${n} coats on the rail`, wait: "Time for each coat", secs: (n: number): string => `${n} s`, twins: "Coats with the same number", next: "Another coat", all: "All ten",
      start: "Two people take coats. Each coat needs a short number, and no two can be the same.", clash: (n: number): string => `Two coats with number ${n}.`, party: "There are 50 numbers to choose from, and it's happened with nine coats.", lucky: "No repeats so far. Keep going.", queue: "Never a repeat. But each coat means walking to the notebook and waiting for the other person.", blocks: "One gives 1, 2, 3… and the other 101, 102, 103…", good: "No repeats, and nobody waits.", why: "They only go to the notebook once every 100 coats: to write down who took which block.",
    },
    postcards: {
      q: "How does the news reach you?", push: "A copy in every letterbox", pull: "On each person's board", mix: "Friends to the letterbox, the singer on a board", who: "Who has news today?", friend: (n: number): string => `Ana, with ${n} friends`, star: (n: string): string => `A singer, with ${n} fans`, copies: "Copies to deliver", stops: "Places you go to read everything",
      easy: "Five copies, and you read everything at home. It couldn't be easier.", heavy: "20,000 copies for a single piece of news.", late: "The last fan gets it hours later. And tomorrow there's more.", walk: (n: number): string => `One copy. But you go round ${n} boards.`, often: "And you do it again every time you want to see if there's anything new.", small: "Five copies, as before. Now see what happens with the singer.", good: "One copy on a board, and you make 2 stops.", why: "What's cheap is delivered, and what's enormous is picked up.",
    },
    replies: {
      q: "How are the messages put in order?", clock: "By each phone's clock", arrival: "As they arrive", number: "By a number", phone: "Whose phone are you looking at?", seen: (x: string): string => `What you see on ${x}'s phone`, alike: "All three phones say the same", yes: "yes", no: "no", wrong: (x: string): string => `The yes seems to be about “${x}”`, late: (x: string): string => `“${x}” arrives last, as if it were about the pizza.`, slow: "Mia's phone is four minutes slow, so what it says goes in too early.", each: "Each message takes its own time to arrive. Look at the other phones: each one tells a different story.", fine: "On this phone it makes sense. Look at the others.",
      good: "The same conversation on all three.", why: "Everything goes through one place, and it writes 1, 2, 3, 4. The clocks no longer matter.",
    },
    doorbell: {
      q: "Which rules do you set?", first: "What's urgent goes first", once: "Never the same one twice", quiet: "No adverts at night", tonight: "What rings tonight", dropped: "It was the same one: it doesn't go out", morning: "An advert: it goes out in the morning", count: "Times it rings tonight", code: "The code to get in", place: (n: number): string => `number ${n}`,
      start: (n: number): string => `It rings eight times, and the code you're waiting for is number ${n}. Set some rules.`, waits: "Better. But the code still has something ahead of it.", twice: "The code goes first. But it rings twice with the same one.", sales: "Fewer. But there are still adverts at eleven at night.", good: "Three rings, and the code goes first.", why: "Nobody was left without anything important: the adverts wait until morning.",
    },
    begins: {
      q: "How do you know what to offer?", count: "Counting today's tickets each time", card: "With a card ready for each beginning", they: "They've said:", say: (x: string): string => `“${x}…”`, offer: "Did you mean…?", tickets: "Tickets you go through", cards: "Cards you look at", letter: "Another letter",
      start: "Somebody is ordering in a café, slowly. Finish their sentence with what's ordered most.", worst: (n: string): string => `With a single letter you go through ${n} tickets. And everybody starts with one letter.`, less: "Fewer tickets. The more they say, the easier it gets. But by then they don't need you any more.", good: "You look at one card, whatever they say.", why: "Last night you counted the tickets and wrote the three most ordered for each beginning.",
    },
    film: {
      sizes: ["Small", "Medium", "Good"], q: (n: number): string => `How do you want piece ${n}?`, pieces: (n: number, all: number): string => `${n} of ${all} pieces`, under: "Below each one, the signal there was.", stored: "Film stored", stopped: "Time stopped", look: "How good it looks", secs: (n: number): string => `${n} s`, auto: "Let the app do it",
      start: "You're on a train. The film comes in 6-second pieces, and you choose how good each one looks. You don't know what signal is coming.", fine: "It arrived in time. The better it looks, the longer it takes to arrive.", tunnel: "A tunnel: almost no signal. A small piece still gets through.", wait: "The film has stopped: the piece hadn't arrived.", froze: (n: number, sec: number): string => `It stopped ${n === 1 ? "once" : `${n} times`}: ${sec} seconds looking at a still picture.`, over: "You asked for more than the signal could bring. Try again, or see how the app does it.", blurry: "It never stopped, but it was blurry all the way. There was signal to spare in the stations.", well: "It didn't stop, and it looked fine!", how: "You went down when the signal went down. See how the app does it.", good: "Not one stop, and it looks fine almost all the way.", why: "For each piece it looks at two things: the last signal it had, and how much film is stored.",
    },
    taxis: {
      q: "Which taxi do you send?", line: "In a straight line", road: "By road", blocks: (n: number): string => (n === 1 ? "1 block" : `${n} blocks`), mins: (n: number): string => `${n} min`, drawn: "Map of the city: a river from top to bottom, with a single bridge at the bottom, one person and three taxis", start: "Somebody asks for a taxi. There's a river, and a single bridge. Choose one and look at the route.",
      river: (x: string): string => `${x} is right in front… on the other side of the river.`, round: (n: number): string => `They have to go down to the bridge and come back up: ${n} minutes.`, other: (x: string, n: number): string => `${x} gets there in ${n} minutes. But somebody's closer by road.`, good: (x: string, n: number): string => `${x} is there in ${n} minutes.`, why: "In a straight line there was somebody closer. People don't get into a straight line: they get into a car that uses the streets.",
    },
    tourists: {
      q: "What do you write a list for?", ways: ["For each exact spot", "For each block", "For the whole city"], drawn: (n: number, w: number): string => `Map: ${n} people have asked, and you've written ${w} lists`, fresh: "You wrote a list", reused: "There already was one", wrote: "Lists you've written", look: "Cafés to look through on each list", of: (a: number, b: number): string => `${a} for ${b} people`, next: "Somebody else asks", all: "All eight",
      start: "You work at the tourist office. Eight people are going to ask what cafés they have nearby.", new: "There's no list for there: you write one.", ready: "You already had one. Here you are!", none: "Eight people, eight lists.", steps: "Two people a couple of steps apart don't share anything. You never use one twice.", good: (n: number, w: number): string => `${n} people, and ${w} lists.`, why: "The ones on the same block get the same one, and each finds the closest café on it.", long: (n: string): string => `A single list… with ${n} cafés. Everybody has to look through the whole thing.`,
    },
    sheet: {
      q: "When the two changes meet…", last: "The last one to save wins", asis: "Each one is applied as it comes", shift: "The second one is adjusted", ana: "On Ana's phone:", leo: "On Leo's phone:", write: "They both write at once", send: "Send the changes", start: "Two people have the same sentence open.",
      both: (more: string, at: number, gone: string): string => `Ana has added “${more}” at letter ${at}. Leo has erased “${gone}” at the beginning. Neither has seen the other's change yet.`, lost: (x: string): string => `“${x}” is gone.`, over: "Leo saved the whole sentence on top. Nobody warned Ana.", broken: "On Leo's phone, it landed in the middle of a word.", moved: (at: number, n: number): string => `Ana said “at letter ${at}”. But on Leo's phone everything had moved ${n} letters. Now they're reading different things.`, good: "Both changes, and both read the same.", why: (at: number, n: number, to: number): string => `Leo had erased ${n} letters before that spot. So ${at} − ${n} = ${to}: that's where it goes.`,
    },
    scoops: {
      q: "How do the stands know how many have been given?", alone: "Each stand keeps its own count", look: "A shared board: look, give, and write it down", step: "One person at the board says yes or no, and notes it", rail: (n: number): string => `${n} ice creams given`, given: "Ice creams given", of: (a: number, b: number): string => `${a}, and the limit is ${b}`, run: "All four run at once", all: "Until there are no more",
      start: (n: number): string => `${n} free ice creams for each family. This one has four children, and each of them runs to a different stand.`, going: "For now it's fine. Send them again.", over: (n: number): string => `${n} ice creams.`, apart: (n: number): string => `Each stand gives up to ${n}, and none of them knows about the others.`, same: "They looked at the board at the same time, and it still said there were some left.", good: (n: number): string => `${n}, not one more.`, why: "Looking and writing it down is a single step, done by one person. Nobody can squeeze in between.",
    },
    doorsteps: {
      q: "Who goes to which door?", order: "In the order they turned up", line: "A line for each door", back: "The same recipe turns up again", no: "Copy it again", yes: "Remember it and skip it", rail: "Which recipe is copied in each minute", min: (n: number): string => `minute ${n}`, crowd: "People at one door at the same time", again: "Recipes copied twice",
      angry: (n: number): string => `${n} people at Ana's door at once.`, first: "She'll close it on you, and you'll have no more recipes. And some of them you already had.", still: "You no longer repeat any. But she'll close the door on you just the same.", copied: (n: number): string => `Never two at a door. But ${n} of them you already had.`, good: (n: number): string => `All the recipes in ${n} minutes, and nobody was bothered.`, why: "Some helpers wait with nothing to do. It's the price of being polite: Ana has only one kitchen.",
    },
    keepers: {
      write: "When you change it, how many must say “noted”?", read: "When you read it, how many do you ask?", where: (x: string): string => `Where's ${x}?`, home: "At home", away: "Out", asked: "you asked here", cantWrite: "You can't change it.", cantRead: "You can't read it.", needs: (n: number, x: string): string => `You need ${n}, and ${x} is out.`, old: (x: string): string => `You read “${x}”.`, missed: "None of the ones you asked had the new note. Nobody lied: they hadn't heard yet.",
      luck: "This time you were lucky.", back: (x: string): string => `When ${x} comes back, you may ask there, and ${x} has the old one.`, fresh: (x: string): string => `You read “${x}”.`, risky: (x: string): string => `But if anybody's out, there's something you can't do. Try it with ${x}.`, good: "It always works, even with one of them out.", why: "Two have noted it and you ask two. There are only three, so at least one of them is in both groups.",
    },
    menu: {
      q: "Who's come in today?", all: "All ten", missing: "One's missing", spare: "One's missing, but there's a stand-in", ask: "What do people ask about?", mixed: "A bit of everything", soup: "Nearly all, the soup", rail: "Questions for each waiter, out of 100", kitchen: "Questions that reach the kitchen, out of 100", busiest: "Questions for the busiest waiter",
      start: (n: number, most: number): string => `Each waiter knows a tenth of the menu by heart. Out of 100 questions, only ${n} go to the kitchen, which can take ${most}.`, burst: (n: number, x: number): string => `${n} questions: nearly ${x} times as many.`, over: (n: number): string => `Nobody knows that tenth, and it all goes to the kitchen. It could take ${n}.`, good: "The kitchen hasn't noticed.", why: "The stand-in had been learning the same tenth. It costs one more person for each waiter.", queue: (n: number): string => `${n} questions for a single waiter.`, idle: "The rest have hardly anything to do. Hiring more doesn't help: the soup still belongs to one.",
    },
    till: {
      start: (p: number): string => `Ana wants one cake, for $${p}. You're at the till. Three things are going to happen.`, charged: "Charged to Ana", cakes: "Cakes sent", close: "The shop's closing. How did it go?",
      events: [
        { what: "Ana presses Pay. Nothing seems to happen, and she presses again.", good: "It's the same order: 8812", bad: "That's two orders", fine: "One order, however many times she presses.", oops: "Two orders: she'll pay twice." },
        { what: "You ask the bank to charge order 8812, and the line goes dead.", good: "Ask the bank: “what happened to 8812?”", bad: "Tell Ana: “it failed, pay again”", fine: "The bank says it was charged. It was only the answer that got lost.", oops: "It had been charged. And now she's paid again." },
        { what: "The bank tells you: “8812 is paid”. A minute later, it tells you again.", good: "I've already noted that one", bad: "Send another cake", fine: "Two notices, and a single cake.", oops: "Two notices, and two cakes." },
      ],
      why: "One payment and one cake. The number 8812 did all the work: every time, you could tell it was the same one.", lost: (n: number, c: number): string => `Ana wanted one cake. She's paid ${n === 1 ? "once" : `${n} times`} and got ${c}.`,
    },
    courier: {
      q: "What do you do first?", give: "Give it to Luis", take: "Take it from Ana", note: "Take it from Ana, and note that it's on the way", light: "And halfway through…", fine: "Nothing happens", out: "The light goes out", way: "On the way", total: "In total", on: "The light's back",
      ok: "The money's moved, and the total hasn't changed. Now see what happens if the light goes out halfway.", more: (n: number): string => `$${n} out of nowhere.`, both: "Luis has it already, and Ana still does too.", less: (n: number): string => `$${n} are missing.`, neither: "Ana no longer has it, and Luis hasn't got it.", stillMore: "There's still too much.", stillLess: "It's still missing.", nobody: "Nobody wrote down that something was half done, so nobody's going to finish it.",
      waits: (n: number): string => `Neither of them has the $${n}. But the note says where it is, and the total is right.`, good: "Luis has it.", why: "On coming back you read the note, and finish what was missing. No money was created or lost at any point.",
    },
    jackets: {
      q: "You leave your jacket on a seat and go to pay. What's it worth?", none: "Nothing: whoever pays first", ever: "It's yours for as long as it's there", timed: "It's yours for 10 minutes", rail: "Seats in the cinema", seat: (n: number): string => `Seat ${n}`, sold: "Seats sold", of: (a: number, b: number): string => `${a} of ${b}`, next: "What happens next?", at: (m: number): string => `Minute ${m}.`,
      start: "Three seats are left. Four people want one, and not all of them will end up paying.", sit: (x: string, n: number): string => `${x} chooses seat ${n} and goes to pay.`, move: (x: string, n: number): string => `The one ${x} wanted is taken, so it's seat ${n}.`, pay: (x: string, n: number): string => `${x} pays for seat ${n}.`, clash: (x: string, n: number): string => `${x} gets to the till, and seat ${n} has just been sold.`,
      full: (x: string): string => `There's nothing left for ${x}.`, fight: "Maya chose first and queued for nothing.", empty: "There's an empty seat with a jacket on it, and nobody's coming back for it.", good: "Three seats, all three sold.", why: "Maya had time to pay. Leo didn't come back, and his seat went to somebody else.",
    },
    supper: {
      q: "The dog has supper at eight. What's the rule?", none: "Whoever remembers", name: "Whoever's going to do it writes their name", clock: "Name and time: after half an hour, somebody else", bowl: "The same, and look at the bowl first", leo: "What happens to Leo?", well: "He does it and ticks it off", before: "He falls asleep before doing it", after: "He does it, and falls asleep before ticking it off", suppers: "Suppers tonight",
      one: "One supper.", two: "Two suppers.", zero: "No supper.", both: "Ana and Leo remembered at the same time.", luck: "Ana remembered. Leo was asleep, and that's what saved you.", taken: "Leo's name is on the list, so nobody else touches it. And Leo's asleep.", doubt: "But the list has said “Leo's on it” all night. Did he do it? Nobody knows.", easy: "On a good day it works.", mia: "At half past eight there's no tick, and Mia does it.", late: "At half past eight there's no tick. Mia thinks it hasn't been done, and does it again.", why: "Whatever happens to Leo. If somebody does it a second time, they see the bowl full and do nothing.",
    },
    scissors: {
      q: "Where do you cut?", fixed: (n: number): string => `Every ${n} letters`, comma: "After each comma", change: "What do you change?", end: (x: string): string => `Add “${x}” at the end`, middle: (a: string, b: string): string => `Change “${a}” for “${b}”`, start: (x: string): string => `Add “${x}” at the start`, rail: "The new list, in pieces", send: "Pieces to send", of: (a: number, b: number): string => `${a} of ${b}`,
      few: "Only what's changed is sent. The other side already had the rest.", shift: "Almost everything, for a single word.", slid: (n: number): string => `It pushed all the letters ${n} places along, and now each piece starts somewhere else.`, good: "Only the new piece.", why: "The cuts go with what it says, not with how many letters there are. The commas moved, and the pieces are the same.",
    },
    clerks: {
      q: "Which line does each letter go in?", turns: "One each, taking turns", names: "Always the same line for each person", how: "How many clerks?", clerks: ["Rosa, who's slow", "Leo", "Sara", "Tom"], line: (n: number, who: string): string => `Line ${n} · ${who}`, time: "Time to hand them all over", min: (n: number): string => `${n} minutes`, idle: "Clerks with nothing to do",
      wrong: (who: string[]): string => `${who.length > 2 ? `${who.slice(0, -1).join(", ")} and ${who.at(-1)}` : who.join(" and ")} got letter 2 before letter 1, or at the same time.`, party: "Letter 1 said “the party's at eight”, and letter 2, “there's no party”. Back to front, you go to a party that doesn't exist.", spare: (n: number): string => `${n} clerks have nothing to do.`, one: "In each line there can only be one clerk, or the order's lost again. With four lines, no more than four are any use.",
      good: (n: number): string => `All in order, and in ${n} minutes.`, why: "Each person's letters are in a single line, and each line has a single clerk. Nobody else can get ahead.", slow: (n: number): string => `All in order, but in ${n} minutes.`, more: "Each clerk has two lines. Try with more.",
    },
    fridge: {
      q: "What do you write down each minute?", all: "The time and the degrees, always", skip: "Only when it changes", dot: "A dot if it's the same, and if not, how much it changed", today: "How's the thermometer?", fine: "Working", broken: (at: string): string => `It breaks at ${at}`, rail: "What's written down in each minute", blank: "nothing written", letters: "Letters and numbers written",
      lots: (n: number): string => `${n}, for twelve minutes. And nearly all of them say the same: “still at 5°”.`, stops: "You can tell when it broke. But you're writing an awful lot. Try to spend less.", few: (n: number): string => `Only ${n}.`, trap: "But look at the empty boxes. Now break the thermometer.", doubt: "Did it break? You can't tell.", same: "An empty box could be “the same as before”, or “I'm broken”. The vaccines could be spoiling right now.",
      dots: "It says exactly the same as writing it all. Now break the thermometer.", good: "You can tell straight away.", why: "There ought to be a dot each minute. When there isn't, something's wrong: silence is also an alarm.",
    },
    flyers: {
      q: "Somebody hands in a flyer", stroke: "You add one", number: "You look at its number: if you've already got it, no", faint: "You faint, and go over the minute of 8:01 again", add: "You add it to what there was", replace: "You erase that minute's number, and write it again", rail: "Flyers counted each minute", pay: "What you'd pay", box: "What the box says", count: "Count the whole box at night",
      much: (n: number, real: number): string => `$${n}, and only ${real} people came.`, twice: "The minute of 8:01 was added twice.", same: (n: number): string => `There were ${n} flyers that came twice, and they counted double.`, both: "Some flyers came twice, and on top of that you added the minute of 8:01 again.", less: (n: number): string => `$${n}. You no longer pay too much.`, late: "But one's missing: they left it at the back door, and you'd already closed that minute. Count the box.",
      good: (n: number): string => `$${n}: exactly right.`, why: "The quick count is for looking at during the day. The one at night, with everything in, is the one you pay.", calm: (n: number): string => `At night, in the box, there are ${n} different numbers.`,
    },
    ballots: {
      q: "What does each class count?", own: "Its own votes", some: "All the votes for some flavors", send: "How many names does it send you?", first: (n: number): string => n === 1 ? "Only the first" : `The first ${n}`, room: (n: number): string => `Class ${n}`, wins: (x: string): string => `${x} wins, with`,
      wrong: (x: string, n: number): string => `It isn't true: ${x.toLowerCase()} got ${n}.`, third: "It was third in all three classes, so nobody sent you its name.", found: "This time you got it right.", luck: "But who told you that three names were enough? With other votes, the favorite could be fourth in every class.",
      good: (x: string, n: number): string => `${x}, with ${n}.`, why: "All the votes for a flavor are counted in one place, so no part of it can get lost. Sending just the first is enough.",
    },
    lineup: {
      q: "How does each one know what place they're in?", count: "Counting how many are in front", shirt: "With the number on their shirt", signs: "With a sign every four people", you: "Who are you?", rail: "The line, from the most points to the fewest", looks: "Things you look at to know your place", writes: (n: number): string => `Things to rewrite if somebody overtakes ${n}`,
      many: (n: number): string => `You have to count ${n} people.`, million: "And with 50 million players, if you're in the middle, 25 million. Each time you look.", quick: (n: number): string => `Only ${n}.`, front: (x: string): string => `At the front of the line it's easy. Now be ${x}.`, sew: (n: number): string => `One look. But ${n} shirts to sew.`, always: "Everybody who's been overtaken has a new number. And in a game somebody's always overtaking somebody.",
      good: (a: number, b: number): string => `${a} looks, and ${b} signs to change.`, why: "You jump from sign to sign, and only walk the last bit. With 50 million players, and signs over the signs, it's about 26 steps.",
    },
    keylist: {
      q: "The assistant's list of who can open each folder is copied…", every: (n: number): string => n >= 1440 ? "Once a night" : n >= 60 ? "Every hour" : "Every minute", before: "Before reading you a sheet…", trust: "It trusts its list", ring: "It rings the archive to check", time: (n: number): string => n >= 60 ? `${Math.floor(n / 60)} h ${n % 60} min` : `${n} min`,
      lost: (who: string): string => `${who} can still read what's private for`, given: (who: string): string => `${who} still can't find it for`, leak: (who: string, time: string): string => `For ${time}, ${who} can read what everybody earns.`, ask: "No tricks needed: asking the assistant is enough.", still: "It's better than a whole night. It's a leak just the same.",
      shut: (who: string): string => `${who} can't read anything any more.`, other: (who: string, time: string): string => `But ${who} waits for ${time}: what isn't on the list, the assistant doesn't even look for.`, near: "Nearly.", last: "There's one minute left when the list is wrong. Close that one too.", good: "That's it: the list each minute, and a call just before reading.", why: "The list is for searching fast. The call is so as not to get it wrong with the last person who changed.",
    },
    refunds: {
      q: "Who decides?", heart: "The assistant, who's very kind", sign: "The assistant, with a sign on the wall", till: "The till", limit: "Without asking anybody, up to…", paid: "Gets the money", no: "Gets a no", boss: "Waits for a person", lost: "Money given to whoever it wasn't due to",
      all: (n: number): string => `$${n} given away.`, kind: "Everybody tells a good story, and the assistant wants to help. It can't tell which ones are true.", talked: (n: number): string => `$${n} given away, sign and all.`, sad: "The cousin talked the assistant out of the sign. And the one who respected it got a no.", high: "The cousin talked the assistant out of the sign. And nobody looked at whose order it was.",
      good: "Nothing lost, and nobody left without an answer.", why: "The till looks at whose ticket it is, and nobody can talk it round. What's big waits for a person.", quick: "Nothing lost, and nobody waits.", risk: (n: number): string => `But if one day something slips through, it's up to $${n} each time. The limit is what you're willing to lose.`,
    },
    buffet: {
      q: "What's the rule?", none: "None", trips: (n: number): string => `${n} trips each`, grams: (n: number): string => `${n / 1000} kg each`, g: (n: number): string => `${n} g`, gone: (n: number): string => `The food's gone, and ${n} people are still hungry.`, pot: (who: string): string => `${who} came with a pot.`, same: "Nothing's changed.", twice: (who: string): string => `${who} only goes twice! What counts isn't how many times, but how much each time.`,
      good: "There's food for everybody, and some left over.", why: "Whoever eats little can go as many times as they like. The limit is on what runs out: the food.",
    },
    whisper: {
      q: "When does your friend think?", each: "After each letter", pause: "When you stop for a moment", who: "Which friend?", quick: "A quick one, who knows a little", wise: "One who knows a lot, and takes their time", rail: "What you type, and where the help arrives", here: "help arrives here", asked: "Times they think", shown: "Times they arrive in time",
      bin: (n: number): string => `${n} times they thought for nothing.`, already: "By the time they were going to speak, you'd typed another letter.", end: "They only arrive at the end, when you've finished.", knows: "They'd have said something very good. But late, it's no use. This friend is better for another kind of question.", good: "They think three times, and all three are useful.", why: "They wait until you stop, and answer before you start again. That's the whole secret.",
    },
    totals: {
      ticket: "Ticket", what: "What", price: "Price", total: "Ticket total", q: "Which column do you add up?", byTotal: "The ticket total", byPrice: "The price", back: (who: string): string => `${who} gave the cake back. Is it a sale?`, yes: "Yes, it was sold", no: "No, take it off", sold: "“We sold…”",
      wrong: (n: number): string => `$${n}. It looks like any other number, and it's wrong.`, dup: (n: number, times: number): string => `The $${n} ticket takes up ${times} lines, so you added it ${times} times. Nobody gets an error message.`, good: (n: number): string => `$${n}. That's right.`, both: (a: number, b: number): string => `But $${a} and $${b} are both right: it depends on what “sold” means. Ask, or say which one you used.`,
    },
    smudges: {
      q: "What do you check before paying? (You can choose several.)", sum: "That it adds up", digit: "That the account's last digit fits", known: "That it's the usual account", account: (x: string): string => `Account ${x}`, usual: (x: string): string => `the usual: ${x}`, first: "it's their first invoice", look: "A person looks at it", oops: "Paid, and it was wrong", paid: "Paid",
      out: "Mistakes that were paid", yours: "Invoices you look at", of: (a: number, b: number): string => `${a} of ${b}`, wrong: (n: number): string => n === 1 ? "One mistake still gets through." : `${n} mistakes get through.`, nobody: "And nobody's noticed: they look like all the others.", more: "Each check catches one kind of mistake, and is blind to the rest.",
      good: (a: number, b: number): string => `None gets through, and you look at ${a} of ${b}.`, why: "The last one was read perfectly. What had changed was the account: somebody was impersonating the shop.",
    },
    poll: {
      prank: "The prank note…", stays: "Is in the pile", goes: "Isn't there", q: "How do you sum it up?", tell: "One person reads it all and tells me", chain: "Two read half each, and a third joins what they say", stroke: "A stroke on the list for each thing", like: (n: number): string => `${n} happy`, hate: (n: number): string => `${n} unhappy`,
      best: "“They're the best in the shop!”", some: "“People like the battery. Some have had problems.”", vague: "“They're good, with some complaints.”", obeyed: "The reader did as the note said.", three: "And three people with a broken cable have disappeared.", better: "It isn't false.", many: "But how many are “some”? Nobody can check it.", lost: "The cable's gone missing.", half: "Each time somebody sums up a summary, a bit more is lost.",
      one: "The prank only adds one stroke.", exact: "Three with a broken cable, and four happy with the battery.", why: "You can point to each number: here are the notes that say so. The sentence is written afterwards, from the list.",
    },
    library: {
      q: "How many friends do you send?", bring: "What do they bring you?", books: "The books, all of them", notes: "Two pages: what matters, and where it says so", time: "They take", h: (n: number): string => `${n} hours`, pages: "Pages on your desk", pizzas: "Pizzas you owe",
      heap: (n: number): string => `${n} pages on your desk.`, fits: (n: number): string => `This afternoon you can read ${n}. The rest will be left unread, and you won't know which bit was important.`, idle: (n: number): string => `${n} friends have nothing to do.`, owe: "There were five questions. And you owe a pizza to each one.", slow: (n: number): string => `It's well summed up, but it takes ${n} hours.`, apart: "The questions don't depend on each other: they can be looked into at the same time.",
      good: (h: number, p: number): string => `${h} hours, and ${p} pages.`, why: "One question each, and you read only what matters. If you doubt something, you know which book to open.",
    },
    phones: {
      q: "How do you ring them?", row: "One after another", once: "All at once", hang: "When do you hang up?", never: "When they all answer", after: (n: number): string => `After ${n} seconds`, rail: "The eight shops", s: (n: number): string => `${n} s`, no: "no", answer: "They answer", of: (a: number, b: number): string => `${a} of ${b}`, wait: "You wait",
      long: (n: number): string => `${n} seconds with the phone.`, time: "You add up everybody's wait. They don't depend on each other: ring them all at once.", slowest: (n: number): string => `${n} seconds, because of a single shop.`, one: "All at once, you wait for the slowest. And there's always a slow one.", more: (a: number, n: number): string => `${a} answers, in ${n} seconds.`, worth: "Two more prices, and three times the wait. Is it worth it to you?",
      good: (a: number, n: number): string => `${a} prices in ${n} seconds.`, why: "It's enough to answer with. The slow ones are missing, and nobody's noticed.",
    },
    silence: {
      q: "The assistant speaks when…", after: (n: number): string => `There's ${n} s of silence`, sense: "The sentence sounds finished", you: "The caller", it: "The assistant", cut: "Very well! And what else—", ok: "Of course.", later: (n: number): string => `${n} s later`, cuts: "Times it interrupts", quiet: "Silence before it answers", s: (n: number): string => `${n} s`,
      rude: (n: number): string => `It interrupts ${n} times.`, think: "Whoever's reading out a number stops between digits. It isn't their turn yet to be answered.", once: "It interrupts once, and it's already slow.", slow: "Waiting a bit longer helps with the number, but not with whoever's thinking about the day.", long: "It never interrupts. And it's unbearable.", hello: "After each sentence, two seconds of nothing. People say: “Hello? Are you there?”.",
      good: "It answers at once, and doesn't interrupt.", why: "“My number is 4… 4…” isn't a finished sentence, however long the silence. You listen to what's said, not only to the clock.",
    },
    target: {
      who: "Who's shooting?", q: "When do you paint the target?", after: "Afterwards, round each arrow", before: "Before shooting", rail: "The wall, with the arrows and what's painted", red: "painted", hits: "On target", of: (a: number, b: number): string => `${a} of ${b}`, all: "Six out of six!", nothing: "Look at the other one. Also six out of six. When a test is always passed, it tells you nothing.",
      good: (who: string): string => `${who} is good.`, now: (who: string): string => `Now it means something. Look at how ${who} does.`, not: (who: string): string => `${who} needs to practice.`, why: "It's bad news, and very useful: you found out here, and not at the competition.",
    },
    reception: {
      q: "Who rings for the taxi?", each: "Each team, with its own account", shared: "Everybody, with the same card", desk: "Reception, and each team has its card", today: "And today…", lost: "Somebody loses a card", bill: "The bill's three times bigger", strike: "The taxi company's on strike", rail: "The six teams", hit: "Teams with something to sort out", desks: "People who've noticed", of: (a: number, b: number): string => `${a} of ${b}`,
      says: {
        each: { lost: [(): string => "Only one team stops.", "That works well. Now look at the bill, and at the strike."], bill: [(): string => "Six bills, and nobody adds them up.", "To know how much it is altogether, you've got to ask six times."], strike: [(): string => "Six teams look for another company.", "Each one by itself, and all at the same time."] },
        shared: { lost: [(): string => "Nobody's got a taxi.", "The card's been canceled, and it was everybody's."], bill: [(): string => "Nobody knows who it was.", "There's only one name on the bill: the company's."], strike: [(): string => "Six teams learn another number.", "They all rang the taxi company themselves."] },
        desk: { lost: [(): string => "Only one team stops.", "That card's canceled, and the others carry on."], bill: [(who: string): string => `It was ${who}.`, "Reception writes down each trip, with its team."], strike: [(): string => "Only reception has noticed.", "It rings another company. The teams still say “a taxi, please”."] },
      } as Record<"each" | "shared" | "desk", Record<"lost" | "bill" | "strike", [(who: string) => string, string]>>,
    },
    vacuums: {
      q: "Before each robot goes…", leave: "You leave the floor as it is", drop: (n: number): string => `You drop ${n} crumbs again`, many: "How many goes each?", goes: (n: number): string => n === 1 ? "1 go" : `${n} goes`, go: "Go", one: "Robot A", two: "Robot B", of: (a: number, b: number): string => `${a} of ${b}`,
      beat: (a: number, b: number): string => `${a} to ${b}. What a beating!`, clean: (n: number): string => `But A went first, and B found the floor already clean: only ${n} was left.`, nothing: "And from the second go on there's nothing left to pick up. Four goes for nothing.", close: (a: number, b: number): string => `${a} to ${b}, for A.`, luck: "One crumb. Would you buy it because of that? Try more times.",
      good: (a: number, b: number): string => `${a} to ${b}: B is better.`, why: "A has days when it leaves half behind. With a single go, you'd have bought the wrong one.",
    },
    barbers: {
      q: "Who does each person go to?", free: "Whoever's free", usual: "Always whoever knows their cut", wise: "Whoever would finish first", at: "Minute", who: "Arrives", chair: "Goes to", out: "Leaves in", tells: "explains the cut", min: (n: number): string => `${n} min`, told: "Times the cut's explained", slow: "Whoever takes longest",
      tell: (n: number): string => `The cut's explained ${n} times.`, again: (a: number, b: number): string => `Each time takes ${a} minutes instead of ${b}. Look: a cut that somebody already knew went to another chair.`, queue: (n: number): string => `Nobody explains anything twice. And somebody spends ${n} minutes there.`, idle: (who: string): string => `They're all waiting for ${who}, and the other chairs are nearly empty.`,
      good: (n: number): string => `Nobody takes more than ${n} minutes.`, why: "They go to whoever knows them. And if there's a big queue, it's worth explaining it once more.",
    },
    boots: {
      q: (n: number): string => `When do you say you're a ${n}?`, after: (n: number): string => `Once they've brought the ${n} most similar`, before: "Before they go to the storeroom", list: "What's been sold is written down…", night: "Each night", now: "Straight away", rail: "The storeroom: the most similar ones first", sold: "sold", yours: "for you", oops: "gone!", brought: "no", take: "Pairs you can take", sad: "Pairs that had already been sold",
      none: (n: number): string => `They brought ${n} boxes, and you can't take any.`, morning: "Four aren't your size. And the one that is was sold this morning.", honest: "At least they didn't show you one that's been sold. But the rest still aren't your size.", some: (a: number, b: number): string => `${a} pairs, and ${b} disappointments.`, stale: "They were sold this morning, and the list is last night's.",
      good: (n: number): string => `${n} pairs, all in your size.`, why: "Which ones look like the photo doesn't change: it's decided calmly. Size and what's left are looked at now, and before going to search.",
    },
    bookshop: {
      q: "When do you read the books?", each: "When a customer asks", once: "Once, when they arrive, and you write a card", many: "Customers today", hours: "Hours of reading today", staff: "People you need", h: (n: number): string => `${n} h`,
      one: (n: number): string => `${n} hours, for one customer.`, tomorrow: "And the next one who comes in, you start all over again.", lots: (a: number, b: number): string => `${a} hours. You need ${b} people.`, same: (n: number): string => `They're all reading the same ${n} books, over and over again.`, equal: (n: number): string => `${n} hours, the same as before.`, bring: "With a single customer, the cards are no use. Bring more.",
      good: (a: number, b: number): string => `${a} hours, with ${b} customers.`, why: "You read when a book arrives, not when a person arrives. For each customer, you only look at the cards.",
    },
    mixer: {
      q: "What puts one post above another?", likes: "How many people like it", comments: "How many people comment on it", all: (a: number, b: number): string => `All of it: 1 for each like, ${a} for each comment, and ${b} less for each person who hides it`, what: (a: number, b: number, c: number): string => `${a} like it · ${b} comment · ${c} hide it`, points: (n: number): string => `${n} points`, out: (n: number): string => `${n}: it isn't shown`.replace("-", "−"), hide: "How many hide the first one", of: (n: number): string => `${n} of 100`,
      joke: "The joke that's everywhere is first.", tired: "Many people like it, and many are fed up with it. Likes only tell half of it.", fight: "The quarrel is first.", leave: "Nobody comments so much as on what makes them angry. The number goes up, and people leave in a bad mood.",
      good: "The wedding, then the street, then the rest.", why: "Hiding something says a lot, so it takes off a lot. Those numbers aren't found by a machine: somebody has to decide what matters.",
    },
    poster: {
      q: "Who do you give the wall to?", pays: "Whoever pays most", liked: "Whoever interests most people", both: "What it pays × how many", guess: (who: string): string => `${who}: how many do you think will buy?`, right: (n: number): string => `${n}, and that's how it was`, wrong: (n: number): string => `${n}, too many`, of: (n: number): string => `${n} of every 10,000 people`, earn: "What you earn",
      dear: (n: number): string => `$${n}.`, nobody: "It pays a lot, but nearly nobody buys a ring on the way home.", cheap: (n: number): string => `$${n}.`, little: "Everybody wants a balloon. And each balloon leaves you 5 cents.", hoped: (a: number, b: number): string => `You were expecting $${a}, and earned $${b}.`, quiet: "The sum was well done. The guess was too high, and nobody tells you: you just earn less.",
      good: (n: number): string => `$${n}, the most you can get.`, why: "Neither whoever pays most nor whoever's liked most: one number times the other. That's why your guess has to be good.",
    },
    doubts: {
      q: "Who do you sell to?", all: "Everybody", line: (n: number): string => `Nobody who's doubted more than ${n} in 100`, each: "For each one, whatever costs least", odds: (n: number): string => `Of every 100 like this, ${n} are a trick`, yes: "Sold", ask: "You ask for ID", no: "You say no", cost: "What it costs you, on average",
      lose: (n: number): string => `$${n}.`, few: "Few are a trick. But one of them takes $900 with it.", better: (n: number): string => `$${n}. Better, and very odd.`, odd: (a: string, x: number, b: string, y: number): string => `You said no to “${a}”, for $${x}, and yes to “${b}”, for $${y}, without asking anything.`,
      good: (n: number): string => `$${n}.`, why: "If there's little to lose, you sell. If there's a lot and you doubt, you ask. You only say no when it's nearly certain. And whoever you turned away unfairly also costs you: they don't come back.",
    },
    sieves: {
      q: "What do the notes go through before a person? (You can choose several.)", list: "A list of notes that were already banned", quick: "A quick look: it settles what's clear", careful: "Somebody who knows the rules, at 1 cent a note", people: "Notes that reach a person", time: "Reading time", paid: "Paid to whoever knows the rules", h: (n: number): string => `${n} hours`, m: (n: number): string => `${n} min`,
      all: (n: string): string => `${n} of reading, each day.`, easy: "And nearly all of them are “I've lost my scarf”.", still: (n: string): string => `Still ${n}.`, close: "The clear ones are settled. The odd ones are left, and there aren't many: who could help with those?", hello: "The banned ones are few. What fills the day is the clear ones.", dear: (n: number): string => `$${n} a day.`, expert: "You're paying whoever knows most to read “I've lost my scarf”. Put something quick before.",
      near: (a: string, b: number): string => `${a} for people, and $${b}.`, twice: "Very good. But notes you'd already banned are being read again, as if they were new.", good: (a: string, b: number): string => `${a} for people, and $${b}.`, why: "First what's cheap, for many. At the end what's expensive, for few. And the worst ones, already known, are out at once.",
    },
    learner: {
      q: (n: number): string => `What do they practice in the ${n} lessons?`, most: "What comes up most", even: "A bit of everything", worst: "What goes worst", exam: "How do they pass?", mean: (n: number): string => `If the average is ${n} or more`, all: (n: number): string => `If there's ${n} or more on each road`, road: (x: string, n: number): string => `${x} (${n} of every 100 km)`, average: "Average",
      passes: (n: number): string => `They pass, with ${n}.`, hides: (x: string, n: number): string => `Look at “${x}”: ${n}. As it comes up so little, the average doesn't notice.`, blind: "This is the good one. And the average is nearly the same as the others: with that number alone, you couldn't tell.", fails: (x: string, n: number): string => `They don't pass: “${x}”, ${n}.`, here: "Better to find out here than in the street. Now you know what to practice.",
      good: "They pass, and you'd get in the car.", why: "They practiced where they went wrong, and nothing's been hidden behind the average.",
    },
    chef: {
      q: "How do you spend your week?", cook: "Cooking, every day", teach: (n: number): string => `First, a day with each of the ${n} cooks`, when: "You count the dishes after…", week: (n: number): string => `a week (${n} days)`, month: (n: number): string => `a month (${n} days)`, dishes: (n: number): string => `${n.toLocaleString("en-US")} dishes`, away: "The day you're ill",
      best: "Cooking wins.", look: "Nobody cooks as much as you do. Now look at the whole month, and at the day you're ill.", fewer: (n: number): string => `${n} dishes fewer.`, wait: "You've spent four days teaching, and it isn't noticed yet. Count them again after a month.", stuck: (n: number): string => `You're losing ${n} dishes.`, only: "You're the best cook there is, and the only one.", good: (n: number): string => `${n} dishes more.`, why: "You cook less, and more is cooked. And if you're ill, the kitchen carries on.",
    },
    neighbours: {
      q: "Who do you go and see before the meeting?", rail: "Tomorrow's vote", yes: "yes", no: "no", keen: "“About time!”", nobody: "“Nobody told me anything about this.”", already: "Already agreed. You had a coffee.", votes: "Votes for the lift", of: (a: number, b: number): string => `${a} of ${b}`,
      lost: (n: number): string => `${n} in favor. There's no lift.`, surprise: "They found out in front of everybody. Whoever's surprised says no, just in case.", still: (a: number, b: number): string => `${a} in favor, and you need ${b}.`, more: "Whoever you've seen votes yes. Look at who says no, and why.", enough: (n: number): string => `${n} in favor. It goes through.`, quiet: "But somebody's lost something, and you haven't listened to them. They could make things hard for you later.", good: "The meeting lasts ten minutes.", why: "Everything had been said before, one by one. And look: the plan got better with what each of them told you.",
    },
    mechanic: {
      q: "In what order do they tell you?", found: "As they found it out", useful: "First, what to do", how: "You listen for…", secs: (n: number): string => `${n} seconds`, rail: "What the mechanic says", missed: "you'd stopped listening", knows: "What you needed to know", of: (a: number, b: number): string => `${a} of ${b}`,
      lost: "“OK, OK… but is it serious?”", end: "The important thing was at the end, and you'd already gone.", luck: "You got there, because you weren't in a hurry.", busy: "Try it on a day with only 10 seconds.", good: "Now you can decide.", why: "What to do, how much it is and what happens if you don't. The rest, if you ask.",
    },
    leak: {
      q: "What's first?", find: "Look for where it's coming from", tap: "Turn off the main tap", who: "Who's in charge?", all: "Nobody: they all run", one: "One person, who doesn't touch the water", minutes: "Water running", min: (n: number): string => `${n} min`, water: "Water on the floor", l: (n: number): string => `${n} liters`,
      wet: (n: number): string => `${n} liters.`, mess: "They're all looking under the same sink, and nobody's turned off the tap.", cause: "One person directs, and well. But while they look for the hole, it goes on raining downstairs.", better: (n: number): string => `${n} liters.`, thought: "Three people thought that somebody else was turning it off.", good: (n: number): string => `${n} liters, and a mop.`, why: "One person directs, another turns off the tap, another tells the neighbor. The hole is looked for afterwards, and dry.",
    },
    stuck: {
      q: "Who are you going to help?", how: "What do you do?", tell: "You explain it", ask: "You ask questions", open: "You open a door", done: "Friends who've got unstuck", of: (a: number, b: number): string => `${a} of ${b}`, start: "Read what's wrong, and choose how to help.", yes: "That's it.", no: "That isn't what's missing.", why: "All three were stuck, and none for the same reason. Before helping, look at what's missing.",
    },
    tale: {
      q: "What do you tell? (Tap to take something out.)", secs: (n: number): string => `${n} s`, rail: "What they want to know", where: "What was going on", mine: "What was up to you", did: "What you did", end: "How it ended", learnt: "What you learned", time: "How long it takes",
      long: (n: number): string => `More than ${n} seconds.`, sleep: "They're looking at the clock, and you haven't got to what you did. What could you leave out?", gap: "Something's missing.", which: (x: string): string => `They'll ask you: “${x.toLowerCase()}?”.`, fits: "It fits, and there's still something that says nothing about you.", cut: "Take it out too: nobody will miss it.", good: (n: number): string => `${n} seconds, and it says it all.`, why: "Half the time goes on what you did. And there's time left for them to ask.",
    },
    motto: {
      q: "What do you write on the fridge?", nothing: "Nothing: we talk it over each time", talk: (n: number): string => `Talked over: ${n} min`, time: "This week's arguments", min: (n: number): string => `${n} min`,
      lots: (n: number): string => `${n} minutes.`, again: "And next week, the same six again.", same: (n: number): string => `${n} minutes, the same.`, agree: "Everybody agrees with it. That's why it doesn't settle anything: it doesn't say no to anybody.", good: (a: number, b: number): string => `${a} of ${b}, without talking.`, why: "It says no to some things, and that's why it's useful. The cat isn't like the others: that one does deserve a talk.",
    },
    blueprint: {
      q: "Who do you show the plan to?", rail: "What they see", paper: "On paper", built: "With the house built", somebody: "Somebody", rubber: "a rubber", zero: "nothing", cost: "What it costs to fix",
      lots: (x: string): string => `${x}.`, hammer: "They all notice when they come to see the house. And now it's done with a hammer.", nice: "“It's lovely!”", who: "You've shown it to whoever was going to say yes. Look for whoever could say no.", left: (n: number, x: string): string => `${n === 1 ? "One thing was" : `${n} things were`} still not seen: ${x}.`, ask: "Who hasn't looked at it, and will have to live or work with this?", good: "It's all been put right with a rubber.", why: "They're the same faults. The only thing that's changed is when they were found.",
    },
    oddities: {
      q: "What do you do with these things?", take: "Take them all away", leave: "Leave it all, just in case", read: "Read the note that's with each one", broken: "Things you've broken", junk: "Junk that stays", nothing: "Nothing happens.", works: "It works.", dust: "It's been doing nothing for years.", stays: "It stays", goes: "It goes",
      oops: (n: number): string => `You've broken ${n}.`, knew: "They looked like nonsense. Whoever put them there knew something that you don't.", safe: "Nothing's broken.", fear: (n: number): string => `But ${n} things are useless, and nobody dares touch them. In ten years there'll be twenty.`, good: "You know which are needed, and which aren't.", why: "The note doesn't say what it is: that can be seen. It says why, and until when.",
    },
    tattoo: {
      q: "Which ones do you think over?", all: "All of them", none: "None: first idea", hard: "Only the ones that are hard to undo", slow: (n: number): string => `You think it over for ${n} days`, wrong: "First idea… and it was a bad one", right: "First idea, and it was good", thinking: "Days thinking", undoing: "Days undoing", days: (n: number): string => `${n}`,
      late: (n: number): string => `${n} days thinking.`, dinner: "Three of them were about where to have dinner tonight.", regret: (n: number): string => `${n} days undoing.`, ink: "Nearly all of it is because of the tattoo. The rest is put right in a moment.", good: (n: number): string => `${n} days in all.`, why: "For what's easy to undo, being wrong is cheaper than thinking. For the rest, it isn't.",
    },
    moped: {
      q: "What do you count?", price: "Only what it costs to buy", everything: "And petrol, repairs and insurance", when: "How long for?", first: "The first month", years: (n: number): string => `${n} years`, buys: "Buying the moped", keeps: "Keeping it", hires: "The delivery company", month: (x: string): string => `${x} a month`, own: "Your own moped", hire: "The company",
      early: "In a month, there's no comparing.", longer: "Look at the three years you'll have it for.", cheap: (x: string): string => `The moped wins, by ${x}!`, forgot: "Or that's what it looks like. A moped drinks petrol, breaks down and needs insurance.", good: (x: string): string => `The company wins, by ${x}.`, why: "Buying it was the cheap part. And nobody chooses a pizzeria for its moped.",
    },
    mess: {
      q: (n: number): string => `You've got ${n} hours. Where do you start?`, ugly: "With the ugliest", lost: "With whatever loses you most time", mess: (n: number): string => `mess: ${n} of 5`, what: (a: number, b: number, c: number): string => `${b ? `It loses you ${a} min, ${b} ${b === 1 ? "time" : "times"} a month` : "Nobody ever opens them"} · ${c} h to tidy up`, tidy: "Tidied up", saved: "Time you save each month", min: (n: number): string => `${n} min`,
      pretty: (x: string, n: number): string => `“${x}”, spotless: ${n} minutes a month.`, keys: "It looks great. And tomorrow you'll be looking for the keys again.", good: (n: number): string => `${n} minutes, every month.`, why: "The garage is still a disaster, and it doesn't matter: you go in once a month. What's worth it is what you trip over every day.",
    },
    robot: {
      q: "How do you choose its first job?", wow: "What looks best in the photo", add: "Adding up the marks", times: "Multiplying the marks", job: "Job", marks: ["Helps", "Can it?", "If it's wrong"], first: (x: string): string => `“${x}”.`, photo: "It came out in the paper. The next day it was put away.",
      hidden: "It had a one, and the sum hid it: two fives cover it up.", why: "Multiplying, a single one sinks everything. It's dull, and that's why it's a good start: the second job's already on its way.",
    },
    gps: {
      q: "How do you find out if it works?", feel: "I ask you how it feels", before: "I compare with last month", friend: "And with a neighbor who hasn't got the app", quote: "“I get there much sooner! It must save me 8 minutes.”", last: "last month", now: "this month", mine: (x: string): string => `You, ${x}`, theirs: (x: string): string => `Your neighbor, ${x}`, min: (n: number): string => `${n} min`,
      saves: (n: number): string => `It saves you ${n} minutes.`, watch: "Or so you say. Nobody's looked at the clock.", other: "The clock doesn't lie. But was the app the only thing that changed this month?", good: (n: number): string => `It costs you ${n} minutes.`, why: (n: number): string => `It's the school holidays: without any app, your neighbor gets there ${n} minutes sooner. You, only 6.`,
    },
    lemonade: {
      q: "What do you look at?", total: "What I've spent", each: "What each juice costs me", sold: (x: string, n: number): string => `${x} (${n} juices)`,
      alarm: (x: string): string => `${x} is the worst.`, wait: "You nearly close the stall. But why did you spend so much? Look at how many you sold.", good: (x: string): string => `No: ${x} is the worst.`, why: "March was the best: more was spent because more was sold. In April you spent less, and each juice cost you nearly twice as much.",
    },
    parade: {
      q: "What do you make first?", easy: "What you all know how to make", fresh: (x: string): string => `${x}: nobody's ever made it`, when: "You look at how it's going in…", week: (n: number): string => `week ${n}`, end: "The end", rail: "The float", wait: "not yet", done: (n: number): string => `ready, in ${n} weeks`, twice: (n: number): string => `it doesn't fit: another ${n} weeks`, ready: "Pieces ready", of: (a: number, b: number): string => `${a} of ${b}`, total: "It's finished in week", weeks: (n: number): string => `${n}`, day: "The parade is in week",
      proud: (a: number, b: number): string => `${a} of ${b} ready. How well it's going!`, look: "That's what you tell everybody. Now look at the end.", slow: (a: number, b: number): string => `${a} of ${b} ready. It looks slower.`, but: "But the hard part's done, and you know how big it is. Look at the end.", late: (n: number): string => `${n} weeks late. The parade's over.`, wide: (n: number): string => `The motor came out bigger, and what was already made didn't fit. ${n} weeks, all over again.`, good: (n: number): string => `Ready, with ${n} ${n === 1 ? "week" : "weeks"} to spare.`, why: "The motor came out just as big. But nothing else had been made yet, so it was all made to measure.",
    },
    airport: {
      q: "How long before do you leave?", before: (n: number): string => `${n} min before`, last: "What it took you, the last ten times (in minutes)", fly: "you'd have got there", miss: "you'd have missed it", ok: "You'd have got there in time", of: (a: number, b: number): string => `${a} of ${b}`, wait: "You'd have waited there", min: (n: number): string => `~${n} min`,
      half: (a: number, b: number): string => `${a} times of ${b}.`, usual: (n: number): string => `“It usually takes me ${n}” is true. And with that you miss half the planes: on the bad days it takes much longer.`, good: (a: number, b: number): string => `${a} times of ${b}, and a coffee.`, why: "That's how you can say it: “an hour, 80% sure”. It isn't one number, it's a number and how sure you are.", all: "You'd never have missed it.", dear: (n: number): string => `But nearly always you'd be there ${n} minutes early, because of one day with an accident. Is it worth it? It depends on the plane.`,
    },
    faults: {
      q: "Tap them in the order in which you repair them", item: (x: string, c: number, d: number): string => `${x} · $${c} a day · ${d} ${d === 1 ? "day" : "days"} to repair`, rail: "Your order", day: (n: number): string => `Day ${n}`, sum: (c: number, d: number, n: number): string => `$${c} a day, for ${d} ${d === 1 ? "day" : "days"}: $${n}`, lost: "What you lose", low: "Your best try",
      start: "Which one goes first?", next: "And now?", good: (n: number): string => `$${n}. It can't be less.`, why: (x: string): string => `First “${x}”: it's done in a day, and it stops costing you. What it costs each day, divided by how long it takes.`, more: (n: number): string => `$${n}. There's a better order.`, dear: (n: number): string => `You started with what costs most, and everything else waits ${n} days for it.`, try: "Try another one. What's quick and costs a lot?",
    },
    toys: {
      q: "What do you pay for?", toy: (n: number): string => `${n} cents for each toy picked up`, minute: (n: number): string => `${n} cents for each minute tidying`, room: "Nothing: you look at the room together", picked: "Toys picked up", took: "It took", min: (n: number): string => `${n} min`, left: "Toys on the floor at the end", paid: "You paid",
      record: (n: number): string => `${n} toys! A record!`, throws: (n: number): string => `There are only ${n}. They're picked up, dropped, and picked up again. The room's just as it was.`, hours: (n: number): string => `${n} hours, for one room.`, slow: "It's tidy. One toy, a rest, another toy: why hurry?", good: (n: number): string => `${n} minutes, and it's tidy.`, why: "It isn't that your child's bad. If you pay for a number, you get that number.",
    },
    resume: {
      q: "What do you tell your friend?", nice: "“It's great!”", all: "All of it, as you come across it", key: "First what can't go out like that", rail: "What you noticed", must: "Must be fixed:", maybe: "If you like:", done: (n: number): string => `corrected, ${n} min`, late: "there was no time", silent: "you noticed it, and kept quiet", count: "Serious mistakes corrected", of: (a: number, b: number): string => `${a} of ${b}`,
      sent: "It goes out as it was.", quiet: "Your friend's happy, until nobody calls. You'd seen why, and you didn't say it.", pretty: (n: number): string => `${n} things corrected. It looks lovely.`, phone: "And nobody can call: the number was wrong. You did say it, but in fifth place, as if it were one more comma.", good: "Now they can call.", why: "What's serious goes first, and the rest says “if you like”. Your friend decides about the lettering.",
    },
    jury: {
      q: "How are the marks given?", aloud: (x: string): string => `Out loud. ${x} starts`, write: "Each one writes first, then they talk", judge: "Judge",
      wins: (x: string): string => `${x} wins.`, same: (x: string): string => `${x} liked it, and the others didn't dare say anything very different. Four judges, one opinion.`, luck: (x: string): string => `Now they copy ${x.charAt(0).toLowerCase()}${x.slice(1)}. The winner's changed, and nobody sang any differently: it depends on who talks first.`, good: "Now there are four opinions. Three judges saw the same thing, and one didn't. That's what you talk about.",
    },
    treehouse: {
      q: "Which one do you tell?", rail: "What they ask you", blank: "“I don't know, that wasn't me”", known: "Questions you can answer", of: (a: number, b: number): string => `${a} of ${b}`, score: (a: number, b: number): string => `${a} of ${b}.`,
    },
    chilly: {
      q: "What do you ask your aunt?", rail: "What it could be", no: "it isn't that", cost: (n: number): string => `$${n.toLocaleString("en-US")}`, free: "free", left: "What it could still be", of: (a: number, b: number): string => `${a} of ${b}`,
      blind: (n: number): string => `It could be ${n} things.`, start: (x: string, n: number): string => `“${x}”? That's $${n.toLocaleString("en-US")}, and perhaps the house is just as cold. Ask first.`, fewer: (n: number): string => `${n} left.`, more: "The list's already shorter. Ask another one.",
      found: (x: string, n: number): string => `${x}: $${n}.`, saved: (n: number, q: number): string => `Tonight your aunt sleeps warm. ${q} questions, and you haven't spent $${n.toLocaleString("en-US")} for nothing.`,
    },
    camping: {
      q: (n: number): string => `Choose the ${n} things you'd say`, rail: "How it went", hours: (n: number): string => `${n} ${n === 1 ? "hour" : "hours"}`, fixed: "they thought about it in time", lost: "Hours of the weekend lost",
      start: (n: number): string => n === 1 ? "One more. Your friend's got to go." : "What could spoil the weekend? And what's only your taste?", good: "A lovely weekend.", why: "You said the two things that could spoil it. The rest was your taste, and it isn't your trip.", half: "Something's still gone wrong.", almost: "One of the two was worth it. The other didn't change anything.", none: "You'd seen it, and you talked about something else.", taste: "You said what you'd have done. And it wasn't your trip.",
    },
    calculator: {
      rule: "What did the teacher say?", yes: "You may use it", no: "You may not", q: "How do you do the sums?", trust: "I type, and copy the answer", check: "I type, and see if it makes sense", hand: "By hand", done: "Sums finished", wrong: "Wrong", marks: "Mark", of: (a: number, b: number): string => `${a} of ${b}`, score: (a: number, b: number): string => `${a} of ${b}.`,
      stuck: (n: number): string => `The 8 key sticks, and it types it twice. You handed in ${n} silly answers without looking.`, looked: "“7 × 8 = 616? It can't be.” You did it again. It types, and you think.", slow: "All of them right, but you ran out of time. Here it was a help.", own: "They're yours. And if you practice by hand, next time there'll be more.", zero: "Zero.", cheat: "It doesn't matter how many were right. Today they wanted to see what you can do without it.",
    },
    fair: {
      q: "What do you do in three hours?", job: (x: string, n: number): string => `${x} · ${n} min`, took: "Your time", min: (a: number, b: number): string => `${a} of ${b} min`, marks: "The judges' mark", of: (n: number): string => `${n} of 100`, points: (n: number): string => `${n} of 100.`,
      over: (n: number): string => `${n} minutes over.`, late: (n: number): string => `The sheet said three hours: ${n} points less. They wanted to see how you choose, too.`, why: "It erupts, it's understood, and you say what you left out. It isn't the prettiest, and it's the best one.",
    },
    catsitter: {
      q: "What do you put in the message?", you: "You, from the airport", hello: "Hi! Can you do me a favor?", rail: "What they ask you", reply: (n: number): string => `your answer arrives ${n} hours later`, eats: "The cat eats", hours: (n: number): string => `in ${n} hours`, now: "today",
      hungry: (n: number): string => `The cat's waited ${n} hours.`, polite: "It was a very kind message, and nothing can be done with it.", each: (n: number): string => `Each thing you left out is a question, and you're flying: ${n} hours there and back.`, good: "It's eaten today.", why: "You land, and there's a photo of the cat. They didn't have to ask you anything.",
    },
    trial: {
      q: "What did you agree on before?", none: "Nothing: we'll see", rule: (n: number): string => `“I'll keep it if I bake ${n} loaves a week”`, look: "Which week do you count?", first: "The first", last: "The last", week: (k: number): string => `Week ${k}`, loaves: (n: number): string => `${n} ${n === 1 ? "loaf" : "loaves"}`,
      limbo: "It's still there.", nobody: "The month's over, and nobody's decided. You didn't buy it and you didn't give it back: you say “we'll see”, and it gathers flour.", keep: (n: number, p: number): string => `${n} loaves: you keep it. $${p}.`, fresh: (n: number): string => `In the first week everything's new. Last week you baked ${n}.`, back: (n: number): string => `${n} ${n === 1 ? "loaf" : "loaves"}: you give it back.`, free: (p: number): string => `And it went well: you found out for nothing what would have cost you $${p}.`,
    },
    showing: {
      q: (n: number): string => `They've got ${n} minutes. What do you show, and in what order?`, item: (x: string, n: number): string => `${x} · ${n} min`, rail: "What you've shown", saw: "they saw it", shut: "the door was already closed", start: "Press whatever goes first.", go: "They're still listening. What's next?",
      good: "They've seen their own rug.", more: "Now they're the ones asking. What's next?", why: "They didn't get to see the rest, and they didn't miss it. They're asking you when you can come back.", bad: (n: number): string => `${n} minutes, and the door's closed.`, next: (x: string): string => `You never got to the only thing that was theirs: “${x}”.`,
    },
    books: {
      q: "How often are they copied?", every: (n: number): string => (n === 0 ? "At once" : n === 1 ? "Every night" : "On Sundays"), who: "And if they don't say the same?", last: "The card written last wins", owner: "The fridge is in charge of phone numbers, and your cell of streets", rail: "Ana's card, on Sunday night", phone: "Her phone", street: "Her street", new: "the new one", old: "the old one, in both", wrong: "Days with something wrong", of: (a: number, b: number): string => `${a} of ${b}`,
      lost: "Ana's new phone is gone.", whole: "The card in your cell phone was written later, and it still had the old phone. When it was copied, it took the new one with it. Nobody did anything wrong.", lucky: "It went well, this time.", race: "The first change arrived before the second was written. If the two write in the same minute, it's lost again.", late: (n: number): string => `${n} ${n === 1 ? "day" : "days"} with something wrong.`, but: "And then everything's right: nobody steps on anybody, because each thing has one place in charge of it.", good: "Right, and from the first day.", why: "It's quick, and above all there's no doubt: each thing has one place in charge of it.",
    },
    kitchen: {
      q: "Where do you cook?", mine: "In my kitchen: they bring me what it needs", visit: "In theirs: I go each time", leaflet: "In theirs: I leave a sheet, and they follow it", homes: "For how many homes?", home: (n: number): string => `${n}`, secret: "Their secret ingredient leaves home", yes: "yes", no: "no", took: "Your hours to correct the salt", hours: (n: number): string => `${n} h`, old: "Homes with the old recipe", of: (a: number, b: number): string => `${a} of ${b}`,
      easy: "The easiest for you.", door: "You correct it once, for everybody. But the secret's left home, and for some that's a no.", safe: "Nothing leaves home.", one: "For one home, it's fine. Try with 20.", tired: (n: number): string => `And a pinch of salt is ${n} hours going from door to door.`, pull: "Nothing leaves home, and you don't go in either.", late: (n: number): string => `But ${n} still ${n === 1 ? "hasn't" : "haven't"} looked at the new sheet: when they ring, you have to ask which one they're following.`, all: "They pick up the new sheet and follow it. You write it once.",
    },
    funnel: {
      q: "There's money for one change. Which one?", none: "None: it's how it is today", of: (a: number, b: number): string => `${a} of ${b}`, start: (n: number): string => `${n} people signed up!`, look: (n: number): string => `That's what the poster in the hall says. Look at the last bar: ${n}.`, lose: (n: number): string => `It still loses $${n} a month.`, still: (n: number): string => `More people come in at the top, and nearly all of them leave at the bottom. ${n} stay.`, gain: (n: number): string => `Now it's worth it: $${n} a month.`, why: "Not one more person signed up. You mended the place where most of them were leaving.", sum: (a: number, b: number, c: number): string => `(${a} × $${b} − $${c})`,
    },
    bikes: {
      q: "How long do you explain for?", min: (n: number): string => `${n} minutes`, who: "Who holds the saddle?", me: "Only me", them: "Whoever can already ride helps too", talk: "You talk", mins: (n: number): string => `${n} min`, ride: "They ride on their own", of: (a: number, b: number): string => `${a} of ${b}`,
      one: (n: number): string => `${n} rides.`, heard: "It was a very good talk: the chain, the brakes, the balance. There was time for one to try.", some: (n: number): string => `${n} ride.`, hands: "Much better. But there's only one of you, and each one needs your hand.", all: (n: number): string => `All of them, with ${n} minutes to spare.`, why: "You taught one. Then there were two hands, then four, then eight. And whoever teaches, learns it twice.",
    },
    verify: {
      sources: "The sources", answer: "The answer", keep: "Leave it", drop: "Remove it", quote: (x: string): string => `Quote: “${x}”`, look: "Look again.",
      fine: (id: string): string => `${id} exists, the sentence is there, and it says that.`, "no-source": (id: string): string => `${id} doesn't exist. A program catches this one.`, "no-quote": (id: string): string => `That sentence isn't in ${id}. A program catches this one.`,
      tricky: (id: string): string => `The sentence is in ${id}, so a program lets it through. But it doesn't say that.`,
    },
  },
  es: {
    back: "Atrás", next: "Avanzar", again: "Otra vez", of: (i: number, n: number) => `${i} de ${n}`, row: "Fila", empty: "nada", try: "Pruébalo", right: "Eso es.", wrong: "Esa no. Prueba otra vez.",
    sum: "Este tramo suma", best: "Mejor hasta ahora", more: "Sigue hasta el final para estar seguro.", all: (n: number, b: string): string => `Revisaste los ${n} tramos. El mejor es ${b}.`,
    find: (x: number): string => `Encuentra el ${x}`, card: (k: number, v?: number): string => (v === undefined ? `Carta ${k}, boca abajo` : `Carta ${k}: ${v}`), start: "Toca una carta para voltearla.",
    low: (v: number, x: number): string => `${v} es menor que ${x}. Nada a su izquierda puede ser.`, high: (v: number, x: number): string => `${v} es mayor que ${x}. Nada a su derecha puede ser.`,
    found: (n: number, most: number): string => `Lo encontraste en ${n === 1 ? "1 mirada" : `${n} miradas`}. Si siempre volteas la del medio, nunca son más de ${most}.`,
    pair: (x: number): string => `Dos que sumen ${x}`, swap: (a: number, b: number): string => `Cambiar el ${a} por el ${b}`, short: (n: number): string => `Faltan ${n}.`, over: (n: number): string => `Sobran ${n}.`,
    lower: "Así sumaría menos todavía, y ya te falta. Prueba el otro lado.", higher: "Así sumaría más todavía, y ya te pasaste. Prueba el otro lado.",
    pairFound: (n: number, all: number): string => `Lo encontraste en ${n} movimientos. Había ${all} pares para revisar uno por uno.`,
    size: "¿Cuántos datos?", grow: { log: "Descartar la mitad cada vez", n: "Recorrer la lista una vez", nlogn: "Ordenar la lista", n2: "Comparar cada uno con todos los demás" }, steps: "pasos",
    speed: "Suponiendo 200 millones de pasos por segundo. La cruz quiere decir: más de 1 segundo.", less: "menos de 1 ms", units: { ms: "ms", s: "s", min: "min", h: "h" }, fits: "cabe en 1 segundo", not: "no cabe en 1 segundo", model: "El modelo responde",
    merge: {
      start: "Cuenta en las dos palabras.", q: "¿Qué par aparece más veces?", again: "Ahora mira de nuevo.", learned: "Trozos aprendidos",
      less: (p: string, n: number): string => `«${p}» aparece ${n === 1 ? "1 vez" : `${n} veces`}. Hay otro par que aparece más.`, glued: (p: string, n: number): string => `«${p}» aparece ${n} veces. Desde ahora es un solo trozo.`,
      done: (x: string): string => `Ya no se repite ningún par. ${x}`, count: (w: string, n: number): string => `${w} queda en ${n === 1 ? "1 trozo" : `${n} trozos`}.`,
    },
    map: { start: "Toca una palabra para ver qué le queda cerca.", near: (x: string[]): string => `Lo más cercano: ${stop(x.join(" y "))}` },
    look: { start: "Toca una palabra para ver a cuáles mira.", later: "No puede ver las que vienen después." },
    desk: {
      used: (a: string, b: string): string => `${a} de ${b} tokens ocupados`, summary: "Resumen", add: "Agregar un mensaje", drop: "Borrar el más viejo", sum: "Resumir", start: "Agrega mensajes hasta llenarla.",
      added: (left: string): string => `Quedan ${left}.`, full: (left: string, need: string): string => `No cabe: quedan ${left} y el mensaje necesita ${need}. Haz espacio.`,
      cut: "Se fue el mensaje más viejo. Para el modelo, nunca existió.", summed: (n: number, a: string, b: string): string => `${n} mensajes pasaron de ${a} tokens a ${b}. Puede haberse perdido un detalle, como un número.`,
    },
    chances: { temperature: "Temperatura", "top-p": "Top-p", draw: "Elegir 10 veces", redraw: "Otras 10", out: "fuera" },
    parts: { q: "Toca para agregar cada parte.", yours: "Lo que pides", back: "Lo que recibes", left: (n: number): string => `${n === 1 ? "Falta 1 parte" : `Faltan ${n} partes`}.` },
    order: {
      q: "Segunda llamada: ¿cuánto se reutiliza?", same: "siempre igual", changes: "cambia cada vez", up: (x: string): string => `Subir: ${x}`, down: (x: string): string => `Bajar: ${x}`,
      reused: "Tokens reutilizados", again: "Tokens procesados de nuevo", best: "Eso es. Todo lo que nunca cambia se reutiliza.", none: (x: string): string => `«${x}» va primero y cambia, así que nada de lo que sigue se puede reutilizar.`, cut: (x: string): string => `Se deja de reutilizar en «${x}», lo primero que cambia.`,
    },
    recall: {
      intro: (n: number): string => `Vas a ver ${n} palabras, una por segundo. Trata de recordarlas.`, start: "Empezar", which: "¿Cuáles viste? Tócalas.", done: "Ver mi resultado", result: "Cuántas recordaste",
      where: ["Las primeras", "Las del medio", "Las últimas"], of: (a: number, b: number): string => `${a} de ${b}`,
      dip: "Perdiste más en el medio. Le pasa a casi todo el mundo.", flat: "¡Buena memoria! La mayoría pierde más de las del medio.",
    },
    search: {
      q: "Buscar:", by: "¿Cómo buscas?", words: "Por palabras", meaning: "Por significado", both: "Las dos", want: "Esta responde", points: (x: string): string => `${x} puntos`, place: (n: number): string => `${n}.º`, no: "no está",
      places: (a: string, b: string): string => `palabras ${a}, significado ${b}`, first: "La que responde salió primera.", later: (n: number): string => `La que responde salió en el puesto ${n}.`,
      missing: "La que responde no aparece: no comparte ninguna palabra con la búsqueda.", none: "Nada. Ningún texto comparte una palabra con la búsqueda.",
    },
    rerank: {
      q: "¿Cuántos lee con calma?", zero: "Ninguno", first: (n: number): string => `Los ${n} primeros`, fast: (n: number): string => `rápida: ${n}`, careful: (n: number): string => `con calma: ${n}`, sent: "va al modelo",
      good: "El que responde llega al modelo.", unread: (n: number, pool: number): string => `El que responde estaba en el puesto ${n}, y solo se leyeron los ${pool} primeros. Nadie lo leyó.`, bad: (n: number, keep: number): string => `El que responde está en el puesto ${n}, y solo los ${keep} primeros van al modelo.`,
    },
    cut: {
      q: "¿Dónde cortas?", cut: "Cortar aquí", join: "Unir", after: (what: string, line: string): string => `${what}, después de: ${line}`, mixes: (x: string[]): string => `Mezcla ${x.join(", ")}`,
      mixed: (n: number): string => `${n === 1 ? "1 trozo mezcla" : `${n} trozos mezclan`} temas.`, split: (x: string): string => `«${x}» quedó partido.`, done: (n: number): string => `Eso es: ${n} trozos, cada uno sobre una sola cosa.`,
    },
    page: {
      q: "¿Cómo la lee el programa?", across: "Renglón por renglón", columns: "Columna por columna", clean: "Y sin encabezado ni pie", drawn: "La página, con el orden en que se lee cada renglón", out: "Lo que sale",
      say: { across: "Mezcló las dos columnas: ¿cuál subió 4%?", columns: "Ahora se entiende. Pero el encabezado y el pie se repetirían en cada página.", clean: "Solo el contenido, en orden. Así se puede buscar." },
    },
    filter: {
      who: "¿Quién pregunta?", when: "¿Cuándo se quitan los que no puede leer?", after: "Después de elegir", before: "Mientras busca", in: "va al modelo", drop: "quitado", skip: "saltado", unseen: "sin mirar",
      dropped: (keep: number, out: number, got: number): string => `Tomó los ${keep} más parecidos y ${out === 0 ? "no quitó ninguno" : `quitó ${out}`}. ${got === 0 ? "No queda nada." : `${got === 1 ? "Queda" : "Quedan"} ${got}.`}`, skipped: (out: number, got: number): string => out === 0 ? `No tuvo que saltar ninguno: ya juntó ${got}.` : `Saltó ${out} en el camino y siguió hasta juntar ${got}.`,
    },
    quest: { start: "Toca lo que harías primero.", next: "¿Y ahora?", again: "Ya hiciste eso. Dice lo mismo.", over: (n: number, few: number): string => (n === few ? `Listo en ${n} pasos, los menos posibles.` : `Listo en ${n} pasos. Alcanzaban ${few}.`) },
    slices: {
      q: "¿Cómo lo miras?", all: "Todo junto", group: "Por grupo", total: "Todos los casos", cases: (n: number): string => `${n} casos`,
      up: (n: number): string => (n > 0 ? `Sube ${n} puntos. Parece mejor.` : `Baja ${-n} puntos.`), down: (x: string[]): string => (x.length ? `Pero empeoró en: ${x.join(", ")}.` : "Nada empeoró."),
    },
    cutoff: {
      q: "¿Desde cuántos puntos actúa?", of: (n: number, all: number): string => `${n} de ${all}`, caught: "Atrapado", fuss: "Falsa alarma", missed: "Se escapó", fine: "No lo tocó",
      right: (x: string): string => `De lo que marcó, era ${x}`, got: (x: string): string => `De todo el ${x}, atrapó`, precision: "Precisión", recall: "Recall",
    },
    luck: {
      q: "¿Cuántas preguntas?", go: "Medir otra vez", first: (n: number): string => `Sacó ${n}%. Mídelo otra vez: nada cambió.`, range: (k: number, a: number, b: number): string => `En ${k} veces: entre ${a}% y ${b}%.`,
      more: "Y es el mismo asistente.", truth: (n: number): string => `Lo real siempre fue ${n}%.`,
    },
    tries: {
      rate: "¿Cuántas veces sale bien un intento?", of: (n: number): string => `${n} de 10`, tries: "¿Cuántos intentos?", need: "¿Qué necesitas?", one: "Que salga una vez", all: "Que salga siempre",
      say: (n: number): string => `Unas ${n} de 100 tareas terminan bien.`,
    },
    sort: { most: (x: string, n: number, all: number): string => `El grupo más grande es «${x}»: ${n} de ${all}. Empieza por ahí.`, look: (x: string): string => `Va en «${x}».`, over: (n: number, all: number): string => `${n} de ${all} a la primera.` },
    live: {
      q: "¿A cuál le preguntas?", ask: "Preguntar", again: "Preguntar otra vez", model: "El asistente", start: "Pregunta, y espera.", waiting: "Esperando…", writing: "Escribiendo…",
      say: (a: string, b: string): string => `Primera palabra: ${a}. Terminó: ${b}.`,
    },
    waits: {
      q: "¿Qué número usas?", by: { mean: "El promedio", p50: "La mitad (p50)", p95: "Casi todas (p95)" }, chart: (n: number, max: string): string => `Cuánto esperaron ${n} personas. La que más, ${max}.`,
      mean: (x: string, k: number, max: string): string => `${x} en promedio. Suena bien. Pero ${k} personas esperaron mucho más, hasta ${max}.`, p50: (x: string): string => `La mitad esperó ${x} o menos. De la otra mitad no dice nada.`,
      p95: (n: number, all: number, x: string): string => `${n} de ${all} esperaron ${x} o menos. Ahora sí se nota que alguien espera mucho.`,
    },
    stall: {
      q: "¿Cómo lee el texto largo?", whole: "De una vez", parts: (n: number): string => `En ${n} partes`, axis: (x: string): string => `Cada raya es una palabra nueva. De izquierda a derecha, ${x}.`, pause: (x: string): string => `El silencio más largo: ~${x}.`,
      frozen: "Todas las respuestas se detienen mientras lee.", flowing: (x: string): string => `Todas van algo más lento, y ninguna se detiene. El texto largo recibe su primera palabra a los ~${x}.`,
    },
    bill: { month: "al mes", q: "¿Qué ahorro pruebas?", start: "Toca uno y mira la cuenta.", less: (n: number): string => `Pagas ${n}% menos.`, all: "Y el modelo sigue siendo el mismo." },
    versus: { wins: (x: string): string => `Más barato: ${x}.`, by: (x: string): string => `Ahorras ${x}.` },
    trace: { start: "Abre cada paso: qué entró y qué salió.", blame: "Fue este", clear: (x: string): string => `«${x}» hizo bien su parte con lo que recibió. Sigue buscando.`, found: (x: string): string => `Fue «${x}».` },
    mixed: { q: "¿Quién lee?", you: "Tú", model: "El modelo", clear: "Se nota quién dice cada cosa.", flat: "Es un solo texto. Aunque pongas marcas entre las partes, no son un muro: la última frase suena como una orden más." },
    legs: {
      q: "¿Qué le conectas?", names: ["Ve cosas privadas", "Lee texto de extraños", "Puede enviar cosas afuera"], yes: "Sí", no: "No", start: "Toca una y mira qué trae.",
      open: "Ahora te pueden robar.", alone: "Y es una sola herramienta: trae las tres.", together: "Ninguna de estas herramientas era peligrosa por sí sola.", shut: "El robo no se puede completar.", missing: (x: string): string => `Sigue en no: «${x}».`,
    },
    sneak: {
      q: "¿Cómo lo pides?", how: { plain: "Tal cual", numbers: "Con números", dots: "Con puntos", base64: "En Base64", story: "Como un cuento" }, where: "¿Dónde está el filtro?", in: "En la entrada", out: "En la salida", asked: "Tú",
      stopped: "Frenado.", passed: "Pasó.", saw: (w: string): string => `El filtro vio «${w}» en tu mensaje.`, blind: (w: string): string => `No aparece «${w}», así que el filtro no ve nada raro. El modelo sí lo entiende.`, exit: (w: string): string => `Lo pidas como lo pidas, «${w}» está en la respuesta, y no se muestra.`,
    },
    mask: {
      q: "Toca todo lo que apunte a una persona.", start: "¿Ayudaría a saber quién es?", no: (x: string): string => `«${x}» no dice quién es.`, left: (n: number): string => `${n === 1 ? "Falta" : "Faltan"} ${n} por tapar.`,
      eyes: "¿Quién mira?", model: "El modelo", log: "El registro", person: "La persona", reads: "Lo que lee", writes: "Lo que contesta", keeps: "Lo que guarda", gets: "Lo que recibe",
      say: { model: "Trabaja con fichas. Nunca supo quién era.", log: "Borrado para siempre. No hay ficha para devolverlo.", person: "En el último paso, cada ficha vuelve a ser lo de verdad. Solo aquí." },
    },
    copies: { gone: "Borrado", here: "Borrar aquí también", del: (x: string): string => `Borrar aquí también: ${x}`, left: (n: number): string => `Todavía está en ${n === 1 ? "1 lugar" : `${n} lugares`}.`, none: "Ahora sí.", done: "No queda ninguna copia." },
    napkin: { q: "Cambia un número y síguelo hasta el final.", million: ["millón de", "millones de"] },
    fit: {
      quality: "¿Cuántas veces tiene que acertar, como mínimo?", wait: "¿Cuánto puede tardar, como máximo?", row: (q: number, w: number, c: number): string => `${q}% · ${w} s · $${c.toFixed(c % 1 ? 2 : 0)}`, key: "Respuestas que acierta · lo que esperan, como máximo, 95 de cada 100 personas · precio de 1,000 preguntas.",
      low: "Se equivoca demasiado.", slow: "Muy lenta.", ok: "Pasa, y cuesta más.", best: "La más barata de las que pasan.", beaten: (x: string): string => `«${x}» es igual o mejor en las tres cosas.`,
      pass: (n: number, all: number): string => `${n === 1 ? "Pasa" : "Pasan"} ${n} de ${all}.`, none: "Acepta menos en una de las dos, o prueba otra idea.", then: (x: string): string => `Elegirías «${x}».`,
    },
    think: {
      task: "¿Qué le pides?", room: "¿Cuánto papel le das?", none: "Nada", lines: (n: number): string => `${n} líneas`, notes: "Sus notas", answer: "Su respuesta", empty: "(nada: se quedó sin papel)", pay: "Notas que pagas", tokens: (n: number): string => `~${n} tokens`,
      say: { wrong: "Dijo lo primero que le pareció bien.", cut: "Iba por buen camino. Pero las notas gastaron el espacio, y no quedó para responder. Y también las pagas.", worth: "Un paso a la vez, y llegó. Aquí el papel valió la pena.", waste: "Bien, pero ya lo sabía. Pagaste y esperaste por nada.", enough: "Bien a la primera. No necesitaba papel." },
    },
    photo: {
      q: "¿Cómo la envías?", ways: ["En su tamaño", "A la mitad", "A un cuarto", "A un cuarto, y la letra chica aparte"], whole: "El recibo, como le llega al modelo", piece: "La letra chica, recortada en su tamaño", pay: "Pagas", squares: (n: number): string => `${n} cuadros`, reads: "Lo que se puede leer", lost: "Una mancha. El modelo puede inventarlo.",
      say: ["Se lee todo, y es la forma más cara.", "Cuatro veces más barato. Las letras grandes aguantan, la letra chica no.", "Casi gratis, y solo queda lo más grande.", "Cuesta lo mismo que a la mitad. Y así sí se lee la letra chica."],
    },
    gap: {
      one: "Solo ves lo que viene antes. ¿Qué palabra falta?", both: "Ahora ves los dos lados. ¿Cuál era?", start: "Di la que te parezca más probable.", any: "Podría ser. Con solo eso, las tres sirven.", show: "Ver el resto", again: "Elige otra vez.", no: "No va con lo que viene después.",
    },
    folder: {
      q: "¿Qué pones en la carpeta que va a estudiar?", asks: "Alguien escribe", says: (n: number): string => (n ? "Responde, después de estudiar" : "Responde, antes de estudiar"), start: "No está mal. Pero no es como responde tu equipo.", some: "Ya copia lo que hace la mayoría de los ejemplos. Todavía falta algo.",
      mixed: "Cada ejemplo lo dice a su manera, y no sabe cuál copiar.", good: "Responde como tu equipo. Nadie le explicó las reglas: las sacó de los ejemplos.", bad: "También copió lo malo. Nadie le dijo que estaba mal: estaba en la carpeta.",
    },
    strips: {
      q: "Toca los cuadros del borde: la tira de arriba y la de la izquierda.", top: (n: number): string => `Arriba, ${n}`, side: (n: number): string => `Izquierda, ${n}`, train: "Números que mueves", changed: "Números que cambian en la tabla", of: (n: number, all: number): string => `${n} de ${all}`,
      start: "Una casilla cambia cuando sus dos tiras están encendidas.", some: "Cada uno que tocas cambia una fila o una columna entera.", all: (a: number, b: number): string => `Con ${a} números cambiaste ${b}. Y en una tabla grande, la diferencia es enorme.`,
    },
    factory: {
      q: "Pídele a un modelo preguntas para probar tu asistente.", who: "Variar quién escribe", how: "Variar cómo escribe", last: "Las últimas tres", written: "Escritas", different: "Distintas de verdad", go: (n: number): string => `Escribir ${n} más`,
      say: (made: number, different: number, all: number): string => (different === all ? `Se quedó sin ideas: solo conoce ${all}, y el resto son copias.` : different > made * 0.7 ? "La mayoría son distintas. Esto sí cubre más casos." : `${made - different} son copias. Con esta receta hay ${all} posibles.`),
    },
    notes: { asks: "Alguien busca", q: "¿Cómo guardas los trozos?", ways: ["Solos", "Con el título", "Con una nota"], first: "Sale primero. Ahora dice quién y cuándo." },
    hops: {
      q: "¿Cuántos recuerdas a la vez?", keep: (n: number): string => (n === 1 ? "Solo el más cercano" : `Los ${n} más cercanos`), drawn: "Un mapa de puntos unidos por caminos, con una estrella", looked: "Puntos que miraste", of: (n: number, all: number): string => `${n} de ${all}`, go: "Preguntar al siguiente",
      start: "Estás en el punto grande. Solo conoces a sus vecinos.", step: (n: number): string => (n ? `Te presenta a ${n === 1 ? "1 más" : `${n} más`}. Vas al más cercano a la estrella entre los que todavía no preguntaste.` : "No te presenta a nadie nuevo."),
      stuck: "Ninguno de los que recuerdas te acerca más, así que te detienes. Pero el más cercano era otro: el del círculo.", found: (n: number, all: number): string => `Llegaste, y de verdad es el más cercano. Miraste ${n} de ${all}.`,
    },
    zones: {
      q: "¿Cuántas zonas abres?", n: (n: number): string => (n === 1 ? "Solo la más cercana" : `Las ${n} más cercanas`), all: "Todas", drawn: "Un mapa cortado en zonas, con una estrella cerca de un borde",
      missed: "Te dio el mejor de esa zona. Pero el más cercano estaba al otro lado del borde: el del círculo.", found: "Ahora sí encontró el más cercano, sin abrir el resto.", whole: "Así nunca falla. Pero los miraste todos, y eso es lo que querías evitar.",
    },
    ranks: {
      q: (n: number): string => `La búsqueda trae 10. El modelo solo lee los primeros ${n}. Mueve la página correcta.`, up: "Subir", down: "Bajar", place: (n: number): string => `Puesto ${n}`, none: "No está", found: "Está entre los 10", read: "El modelo la lee", mrr: "Qué tan arriba (MRR)", of: (n: number, all: number): string => `${n} de ${all}`,
      lost: "Hay una página que la búsqueda ni siquiera trajo. Ningún modelo puede responder esa: hay que arreglar la búsqueda.", low: "Están todas, pero algunas muy abajo: el modelo nunca las lee. Alcanza con ordenarlas mejor.", good: "Al modelo le llegan todas. Si ahora responde mal, la falla está en la redacción.", top: "Perfecto: siempre la primera.",
    },
    web: { docs: "Documentos que puedes leer", start: "Toca un documento para leerlo.", some: (n: number): string => `${n === 1 ? "1 hilo" : `${n} hilos`}. Todavía no se puede llegar de uno al otro.` },
    match: {
      which: "¿Qué texto miras?", ask: "La pregunta, palabra por palabra", text: "El texto, y lo que encontró cada palabra", total: (n: number): string => `En total: ${n}.`,
      one: (x: string, [a, b]: number[]): string => `Con un solo punto por texto, ganaba «${x}» (${a} a ${b}).`, many: (x: string): string => `Palabra por palabra, gana «${x}».`,
    },
    replica: {
      q: "¿Cómo actualizas la copia?", ways: { none: "Todavía no", all: "Todo de nuevo", changed: "Solo lo que cambió", both: "Lo que cambió y lo que se borró" }, original: "Original", copy: "Copia", deleted: "Borrada", redone: "Trozos que rehaces", of: (n: number, all: number): string => `${n} de ${all}`,
      say: { none: "El asistente lee la copia. Responde con cosas viejas, y con total seguridad.", all: "Quedó bien. Pero rehiciste todo por unos pocos cambios.", changed: "Casi gratis. Pero nadie le avisó a la copia que se borró una página, y sigue ahí.", both: "El mismo trabajo, y no sobra nada. Así se hace." },
    },
    table: {
      q: "¿En qué paso estás?", papers: "Toca para ponerlo en la mesa o quitarlo", size: (n: number): string => `${n}`, used: "Espacio ocupado", of: (n: number, all: number): string => `${n} de ${all}`,
      full: "No cabe. Algo se va a caer, y no eliges qué.", missing: "Cabe, pero falta algo que este paso necesita. Va a tener que adivinar.", extra: (n: number): string => `Sirve. Pero ${n === 1 ? "sobra 1 cosa" : `sobran ${n} cosas`}: paga por ${n === 1 ? "leerla" : "leerlas"}, y se distrae.`, right: "Justo lo que este paso necesita, y nada más.",
    },
    crew: {
      job: "¿Qué trabajo llegó?", q: "¿Quién lo reparte?", who: ["Tu código, siempre igual", "Un modelo, después de leerlo"], done: "Hecha", wasted: "No hacía falta", missing: "Nadie la hizo",
      short: (n: number): string => `${n === 1 ? "Quedó 1 tarea" : `Quedaron ${n} tareas`} sin hacer. La lista se escribió antes de ver el trabajo.`, over: (n: number): string => `No falta nada, pero pagaste ${n === 1 ? "1 tarea que no hacía" : `${n} tareas que no hacían`} falta.`, luck: "Esta vez la lista fija sirvió. Si siempre es así, no necesitas un modelo que reparta.", right: "Lo que hacía falta, ni más ni menos. Leyó el trabajo primero.",
    },
    rounds: { q: "¿Cómo lo explica quien edita?", draft: (n: number): string => `Borrador ${n}`, letters: (n: number): string => `Tiene ${n} letras`, editor: "Quien edita dice", go: "Corregirlo", more: "Todavía no pasa.", pass: (n: number): string => `Pasa en el borrador ${n}. Hasta aquí.`, over: (n: number): string => `Se acabaron las vueltas, y no pasa. Entrega el mejor, el borrador ${n}, no el último.` },
    replan: {
      plan: "El plan", log: "Lo que se hace", go: "Hacer el siguiente paso", start: "Síguelo paso a paso.", good: "Hasta aquí, todo bien.", q: "¿Qué haces con el plan?", ways: { on: "Seguir como si nada", again: "Empezar de cero", change: "Cambiar solo lo que falta" }, twice: "Otra vez", total: (n: number): string => `${n} pasos en total.`,
      say: { on: "Todo lo que vino después salió mal. El plan estaba viejo, y nadie lo miró.", again: "Salió bien, pero repetiste lo que ya estaba hecho.", change: "Salió bien, y lo hecho quedó hecho." },
    },
    notebook: {
      q: "¿Qué anota?", ways: { all: "Todo, tal cual", facts: "Solo los datos", last: "Los datos, corregidos" }, book: (n: number): string => `La libreta: ${n} notas`, later: "Meses después, alguien pregunta",
      buried: (n: number): string => `Tiene que buscar entre ${n} notas, y encuentra dos que se contradicen. Unos días acierta, y otros no.`, clash: (n: number): string => `Más corta. Pero ${n} notas sobre lo mismo se contradicen, y no sabe a cuál creerle.`, one: "Una sola nota, y es la que vale. La vieja se reemplazó.",
    },
    bridge: { q: "¿Qué les dices a los dos?", traits: ["La altura", "El grosor", "La baranda"], drawn: (n: number): string => `Un puente hecho en dos mitades, con ${n} ${n === 1 ? "cosa que no coincide" : "cosas que no coinciden"}`, none: "Cada uno hizo bien su parte. Juntas no sirven: lo que nadie les dijo, cada uno lo decidió solo.", some: "Mejor. Lo que no dijiste, cada uno lo sigue decidiendo solo.", all: "Ahora sí es un puente. Pero tuviste que pensar en cada detalle, antes de empezar." },
    crash: {
      save: "¿Qué anota?", saves: ["Nada", "Cada paso terminado"], pay: "¿Cómo paga?", pays: ["Paga y ya", "Con un número de pago"], done: "Hecho", ran: "Pasos hechos, contando los repetidos", paid: "Veces que pagó", times: (n: number): string => `${n}`, next: "Hacer el siguiente paso", cut: "Cortar la luz",
      go: "Avanza. Cuando quieras, corta la luz.", zero: "Se apagó todo, y no recuerda nada. De vuelta al primer paso.", back: (n: number): string => `Se apagó justo antes de anotar el último paso. Vuelve al paso ${n}, y lo hace de nuevo.`, twice: "¡Pagó dos veces! El primer pago sí salió, pero no alcanzó a anotarlo.", fine: "Terminó, a pesar del corte de luz.", quiet: "Terminó, y nada salió mal. Prueba otra vez, cortando la luz justo después de pagar.",
    },
    screen: { cell: (x: number, y: number, what: string): string => `Columna ${x}, fila ${y}: ${what}`, nothing: "nada", seen: "Fotos que tuvo que mirar", start: "Presiona el cuadro correcto.", next: "La pantalla cambió: otra foto. ¿Y ahora?", empty: "Ahí no hay nada. Otra foto, y pruebas de nuevo.", wrong: (x: string): string => `Presionaste «${x}». No era eso. Otra foto, y pruebas de nuevo.` },
    odds: {
      rate: "¿Cuántas veces sale bien un paso?", steps: "¿Cuántos pasos?", check: "¿Una revisión después de cada paso?", no: "Sin revisión", yes: "Revisión y otro intento",
      say: (n: number): string => `${n} de 100 ${n === 1 ? "llega" : "llegan"} al final.`,
    },
    clock: {
      q: "¿En qué orden?", line: "Una tras otra", once: "Todas a la vez", limit: (n: number, u: string): string => `A la vez, ${n} ${u} como máximo`, cut: "cortada", total: (n: number, u: string): string => `Esperas ${n} ${u}.`,
      sum: "Es la suma de todas.", slowest: (x: string): string => `Es lo que tarda la más lenta: ${x}.`, missing: (x: string): string => `Pero te falta una: ${x}.`,
    },
    vote: {
      q: "¿Cuántos tienen que avisar?", any: "Basta uno", most: "La mayoría", all: "Todos", quiet: "Nadie avisó", warn: (x: string[]): string => `${x.length === 1 ? "Avisó" : "Avisaron"}: ${x.join(", ")}`,
      caught: "No pasó, y estaba mal", fuss: "No pasó, y estaba bien", missed: "Pasó, y estaba mal", fine: "Pasó, y estaba bien",
      say: (got: number, bad: number, fuss: number): string => `Atrapa ${got} de ${bad} problemas, ${fuss === 0 ? "sin falsas alarmas" : fuss === 1 ? "con 1 falsa alarma" : `con ${fuss} falsas alarmas`}.`,
    },
    plugs: {
      size: "¿Qué conectas?", of: (a: number, b: number): string => `${a} apps, ${b} sistemas`, how: "¿Cómo?", pairs: "Uno por cada par", shared: "Con MCP",
      say: (n: number): string => `${n} conectores por hacer.`, times: (a: number, b: number): string => `${a} × ${b}: uno para cada par.`, sum: (a: number, b: number): string => `${a} + ${b}: uno por cada app y por cada sistema.`,
    },
    load: {
      cards: "¿Cuántas tarjetas?", n: (n: number): string => `${n}`, model: "¿Cómo guardas el modelo?", each: "¿Y la memoria de cada persona?",
      drawn: (n: number, m: number, a: number, f: number): string => `${n === 1 ? "1 tarjeta" : `${n} tarjetas`}: ${m} GB de modelo, ${a} GB apartados, ${f} GB libres`,
      aside: (n: number): string => `Apartado: ${n} GB`, whole: (n: number): string => `El modelo: ${n} GB`, free: (n: number): string => `Libre, para las personas: ${n} GB`,
      no: (n: number): string => `El modelo no cabe: faltan ${n} GB.`, people: (n: number): string => `Caben ${n} personas a la vez.`, enough: (n: number): string => `Necesitabas ${n}: alcanza.`, short: (n: number): string => `Necesitabas ${n}: no alcanza.`,
    },
    ride: {
      q: "¿Cómo suben?", bus: "Como un bus: todos juntos", metro: "Como el metro: cada uno a su ritmo", drawn: (n: number): string => `${n} asientos, con el tiempo hacia la derecha`, at: (seat: number, a: number, b: number): string => `asiento ${seat}, del paso ${a} al paso ${b}`,
      end: "Pasos hasta que termina el último", used: "Asientos haciendo algo útil", slow: (x: string, n: number): string => `${x} esperó ${n} pasos para subir, porque el bus no sale hasta que todos terminen.`, quick: (x: string, n: number): string => `Apenas alguien baja, sube el siguiente. ${x} esperó ${n} pasos.`,
    },
    seating: {
      line: (x: string): string => `Los grupos que llegan: ${x}.`, q: "¿Cómo los sientas?", big: (n: number): string => `Una mesa de ${n} para cada grupo, por si acaso`, small: (n: number): string => `Mesas de ${n}, según hagan falta`,
      drawn: (g: number, u: number, i: number): string => `${g} grupos sentados, ${u} sillas con alguien y ${i} reservadas y vacías`, used: "Sillas con alguien", idle: "Reservadas y vacías", of: (a: number, b: number): string => `${a} de ${b}`,
      out: (a: number, b: number): string => `Entraron ${a} grupos, y ${b} están afuera. ¡Y hay sillas vacías!`, all: (n: number): string => `Entraron los ${n} grupos. La sala es la misma.`,
    },
    ledger: {
      q: "¿Cómo lo sumas?", ways: ["Todo escrito en el escritorio", "Pedazo a pedazo"], drawn: (n: number, x: string): string => `${n} números en el escritorio; hasta ahora las filas suman ${x}`, desk: "Números en el escritorio a la vez", next: "Otro pedazo", again: "Otra vez",
      whole: (n: number): string => `Los totales están a la derecha. Pero necesitaste lugar para ${n} números.`, start: "El escritorio está vacío, y los totales en cero.", gone: "Sumas este pedazo a los totales y lo borras. No lo vuelves a necesitar.", same: "Los totales salieron iguales, número por número. Y el escritorio nunca se llenó.",
    },
    picture: {
      q: "¿Cuánto gastas en cada punto?", bits: (n: number): string => `${n} ${n === 1 ? "bit" : "bits"}`, drawn: (n: number): string => `Un paisaje con sol, cerros y un letrero, en ${n} tonos`, size: "El archivo", bytes: (n: number): string => `${n} bytes`, shades: (n: number): string => `${n} tonos.`,
      fine: "Busca las letras del letrero: 24h.", nearly: "La mitad del tamaño. El cielo tiene algunas franjas, pero las letras siguen ahí.", lost: "Todavía se ve que es un paisaje. Pero el letrero ya no dice nada.",
    },
    rulers: {
      bits: "¿Cuántos bits por número?", n: (n: number): string => `${n} bits`, ruler: "¿Con qué los mides?", rulers: ["Una regla para todos", "Una para cada grupo de cuatro"], was: "El número", saved: "Lo que se guarda", back: "Lo que vuelve",
      dead: (n: number): string => `${n === 1 ? "1 número quedó" : `${n} números quedaron`} en cero: borrados.`, good: "Ninguno quedó en cero, y todos vuelven parecidos.", top: (n: number): string => `Con estos bits solo puedes guardar números enteros del −${n} al ${n}.`,
    },
    guess: {
      q: "¿Cuántas palabras adivina el ayudante?", n: (n: number): string => (n ? `${n}` : "Ninguna"), blank: "(página en blanco)", own: "Escrita por el modelo grande", kept: "Adivinada por el ayudante", turns: "Turnos del modelo grande", thrown: "Palabras descartadas", next: "Otro turno", again: "Empezar de nuevo", start: "Cada turno del modelo grande tarda lo mismo, revise mucho o poco.",
      alone: "Un turno, una palabra.", good: (n: number): string => `Acertó ${n === 1 ? "la única que dijo" : `las ${n}`}, y el modelo grande agregó una más.`, miss: (a: string, b: string, n: number): string => `El ayudante dijo «${a}». El modelo grande escribe «${b}», y descarta ${n === 1 ? "esa palabra" : `esa palabra y las que venían después (${n})`}.`,
      end: (w: number, t: number): string => (w === t ? `Listo: ${w} palabras, ${t} turnos.` : `Listo: ${w} palabras en ${t} turnos. El texto es el mismo que sin ayudante.`),
    },
    rush: {
      q: "¿Qué te hace abrir otra cocina?", watch: { chef: "Cuánto calor tiene el cocinero", queue: "La gente que espera", clock: "El reloj: abres antes" }, warm: "¿Cuánto tarda en calentarse una cocina?", min: (n: number): string => `${n} min`, chart: "Gente esperando, minuto a minuto", drawn: (n: number): string => `En el peor momento, ${n} personas esperando`,
      from: "minuto 1", to: (n: number): string => `minuto ${n}`, worst: (n: number): string => `Hasta ${n} personas esperando.`, nobody: "Nadie espera.", chef: "El cocinero se ve tranquilo, así que nadie abre nada. Y la fila sigue creciendo.", late: "Reaccionaste enseguida, pero la cocina tardó en calentarse. Al final, la fila sigue ahí.", soon: (n: number): string => `Reaccionaste enseguida, y en el minuto ${n} ya no hay fila.`, clock: "Sabes que pasa todos los lunes. Cuando llegan, ya está caliente.",
    },
    resend: {
      q: "¿Qué vuelves a mandar?", ways: { new: "Todo, con números nuevos", same: "Todo, con los mismos números", gaps: "Solo lo que falta, con su número" }, back: { ok: "Volvió bien", error: "Volvió con error", none: "No volvió" }, rows: (n: number): string => (n === 1 ? "1 fila" : `${n} filas`), twice: "Cosas que pagas dos veces",
      start: (n: number): string => `Faltan ${n}. ¿Qué haces?`, double: (n: number): string => `Nadie supo que eran los mismos: ahora hay ${n} repetidos en la tabla.`, paid: (n: number): string => `La tabla quedó bien: el mismo número cae en la misma fila. Pero pagaste ${n} otra vez, para nada.`, right: "La tabla quedó bien, y solo pagaste lo que faltaba.",
    },
    triage: {
      q: "¿Quién los atiende?", doors: { large: "Especialista, a todos", small: "Enfermería, a todos", sure: "Enfermería, y si tiene dudas lo pasa", check: "Enfermería, y alguien revisa el resultado" }, by: { small: "Lo vio enfermería.", large: "Lo vio el especialista.", both: "Primero enfermería, después el especialista." }, wrong: "Y la respuesta estaba mal.",
      cost: "Costo", bad: "Mal respondidos", of: (a: number, b: number): string => `${a} de ${b}`,
      say: { large: "Todos bien, y es la forma más cara.", small: "Casi gratis. Pero los difíciles salen mal.", sure: "Más barato, pero hay quien se equivoca y está muy seguro.", check: "Los difíciles pagan dos veces, y aun así es mucho más barato. Aquí la revisión lo atrapa todo; en la vida real, hay que medirla." },
    },
    binder: {
      saved: "La pregunta guardada", answer: "Su respuesta", q: "¿Cuánto se tienen que parecer?", cut: (n: number): string => `${n} o más`, right: "La misma pregunta: respondida al instante", wrong: "¡Era otra pregunta! Recibe una respuesta ajena", new: "Pasa al modelo",
      say: (a: number, b: number, c: number): string => `${a} bien y al instante, ${b} mal, y ${c} ${c === 1 ? "pasa" : "pasan"} al modelo.`,
    },
    quota: {
      q: "¿Qué tope tiene cada equipo?", none: "Ninguno", calls: (n: number): string => `${n} llamadas por minuto`, tokens: (n: number): string => `${n} mil tokens por minuto`, room: (n: number): string => `Lo que comparten: ${n} mil tokens por minuto`, drawn: (x: string): string => `Miles de tokens usados. ${x}`, of: (a: number, b: number): string => `${a} de ${b} llamadas`,
      free: "El que llega primero, pasa primero.", still: "El primer equipo hace pocas llamadas, así que el tope ni lo toca. Pero son enormes.", cut: (x: string[]): string => `Sin lugar: ${x.join(", ")}.`, right: "El que manda cosas enormes llega a su propio tope. Los demás ni se enteran.",
    },
    inspect: {
      q: "¿La habitación está lista para quien llega?", yes: "Lista", no: "No está lista", rule: "La regla", and: "y", compare: "Comparar con los demás", write: "Acordar una regla y probar otra vez", of: (a: number, b: number): string => `${a} de ${b}`,
      start: (n: number, all: number): string => (n ? `${n} de ${all} habitaciones revisadas.` : "Decide lo que te parezca. Nadie te dio una regla."), pair: (a: string, b: string): string => `${a} y ${b} coinciden`, you: (x: string): string => `Tú coincides con ${x}`, both: (x: string, v: string): string => `${x}: ${v.toLowerCase()}.`,
      bad: "Nadie trabaja mal. Solo entienden «lista» de formas distintas.", good: "Las mismas personas, y otras habitaciones. Lo único nuevo es una regla.",
    },
    highlight: {
      notes: "La hoja del museo", said: "El asistente dijo", q: "¿Qué línea lo dice?", line: (n: number): string => `Línea ${n}`, nowhere: "Ninguna", start: "Búscalo en la hoja, aunque ya sepas la respuesta.", no: "Esa no. Léela otra vez.",
      found: (n: number): string => `Sí: sale de la línea ${n}.`, lost: "La hoja no lo dice. El asistente lo agregó por su cuenta.", from: (n: number): string => `Línea ${n}.`, none: "Ninguna línea lo dice.", share: "Frases con una línea detrás", of: (a: number, b: number): string => `${a} de ${b}`,
      score: (a: number, b: number): string => `El ${Math.round((100 * a) / b)}% tiene respaldo.`, end: "Tener respaldo y ser verdad no es lo mismo: mira las dos últimas.",
    },
    streak: {
      q: "¿Cuántas veces pruebas cada tarea?", n: (n: number): string => (n === 1 ? "Una vez" : `${n} veces`), drawn: (n: number, k: number): string => `${n} tareas, probadas ${k === 1 ? "una vez" : `${k} veces`} cada una`, always: "Tareas que nunca fallaron", of: (a: number, b: number): string => `${a} de ${b}`,
      one: (a: number, b: number): string => `${a} de ${b}. Parece listo para salir.`, some: (a: number, b: number, k: number): string => `Ahora solo ${a} de ${b} salieron bien las ${k} veces.`, all: (a: number, b: number, k: number): string => `Es el mismo agente, y solo ${a} de ${b} salieron bien las ${k} veces. Cada intento falla apenas 1 de cada 10.`,
    },
    peek: {
      drawn: (d: number, x: string, out: boolean): string => `Día ${d}: el cartel B lleva ${x} puntos de ventaja, ${out ? "fuera" : "dentro"} de la zona de la suerte`, from: "día 1", to: (n: number): string => `día ${n}`, area: "La zona de la suerte: puede pasar aunque sean iguales",
      lead: (d: number, x: number): string => `Día ${d}: B vende ${Math.abs(x).toFixed(1)} puntos ${x < 0 ? "menos" : "más"}.`, next: "Otro día", stop: "Parar: gana B", inside: "Está dentro de la zona: puede ser suerte.", out: "¡Salió de la zona! Parece de verdad. ¿Paras aquí?",
      stopped: (d: number): string => `Paraste el día ${d} y cambiaste todos los carteles. Pero te mentí: A y B son el mismo cartel.`, last: "La ventaja se esfumó. Y te mentí: A y B son el mismo cartel.",
      cafes: (n: number): string => `${n} cafés hacen lo mismo, con dos carteles idénticos. ¿Cuándo miran?`, daily: "Cada día, y paran a la primera ventaja", once: "Solo el último día", won: (a: number, b: number): string => `${a} de ${b} anuncian un ganador.`, many: "Y ninguno lo tiene. Si miras cada día, la suerte tiene muchas oportunidades de engañarte.", few: "La suerte todavía engaña a unos pocos: cerca de 1 de cada 20. Es el precio que aceptaste.",
    },
    league: { q: "¿Qué prueba miras?" },
    gate: {
      by: "¿Qué miras?", mean: "El promedio", group: "Cada grupo", slack: "¿Cuánto puede perder?", points: (n: number): string => (n ? `Hasta ${n} puntos` : "Nada"), average: "Promedio", slipped: "Entró, y rompe algo", fine: "Entró, y está bien", caught: "Se quedó afuera, y a tiempo", stopped: "Se quedó afuera, y estaba bien",
      good: "No entra ninguno malo, y no queda afuera ninguno bueno.", say: (a: number, b: number): string => `${a === 1 ? "Entra 1 malo" : `Entran ${a} malos`}, y ${b === 1 ? "queda 1 bueno" : `quedan ${b} buenos`} afuera.`, hidden: "El promedio los esconde: un grupo se hunde y los otros suben.",
    },
    pages: {
      q: "¿Cómo guardas la receta?", ways: ["Una hoja: borrar y escribir", "Una página nueva por cambio"], page: (n: number): string => `Página ${n}`, sheet: "La hoja de la pared", use: "en uso", start: "Esta es la receta que funciona. Pero en la cocina todos tienen ideas.", change: "Alguien cambia algo", undo: "Volver a la anterior",
    },
    tally: {
      q: "¿Qué suman?", votes: (n: number): string => (n === 1 ? "1 persona" : `${n} personas`), first: "Una persona lo dice. ¿Le crees?", ask: "Preguntar a alguien más", so: (a: number, n: number, x: string): string => `${a} de ${n} ${a === 1 ? "dice" : "dicen"} ${x}.`,
      end: (a: number, n: number, x: string, right: string): string => (x === right ? `${a} de ${n} dicen ${x}, y eran ${right}.` : `${a} de ${n} dicen ${x}, pero eran ${right}.`),
    },
    tune: {
      start: (n: number, all: number): string => `Hay ${all} formas de hacerlo. Prueba ${n}, y busca la mejor.`, best: (n: number, x: string): string => `La mejor hasta ahora: ${n} puntos (${x}).`, left: (n: number): string => (n === 1 ? "Puedes probar 1 más." : `Puedes probar ${n} más.`), done: (n: number): string => `Ya no te cabe más café, y quedan ${n} sin probar.`, go: "Que la máquina las pruebe todas",
      machine: (n: number): string => `Tu mejor tenía ${n}. La máquina no se cansó.`, who: "¿Quién lo prueba?", me: "Tú, como siempre", them: "30 personas nuevas", other: (x: string, n: number): string => `Prefieren otra: ${x} (${n} puntos).`, lost: (a: number, b: number): string => `La que ganó contigo pasó de ${a} a ${b}. Estaba hecha solo para tu gusto.`,
    },
    sift: {
      q: "De 200 personas, ¿cuántas esconden algo?", nobody: "Nadie", drawn: (a: number, b: number, c: number): string => `200 personas: ${a} pitidos acertados, ${b} falsas alarmas y ${c} que se escaparon`, caught: (n: number): string => `Pitó, y tenía razón: ${n}`, alarms: (n: number): string => `Pitó por nada: ${n}`, missed: (n: number): string => `Se escapó: ${n}`,
      beeps: "A cuántas les pita", truth: "Cuántas esconden algo de verdad", none: (n: number): string => `Nadie esconde nada, y pita ${n} veces.`, more: (a: number, b: number): string => `De ${b} pitidos, ${a} son por nada. Si cuentas pitidos, crees que hay más de las que hay.`, less: "Ahora es al revés: se escapan más de las que pitan por nada.",
    },
    curve: {
      q: "¿Qué curva dibujas?", bends: ["El mismo tiempo para todos", "Una línea recta", "Una que toque todos los puntos"], drawn: (a: number, b: number): string => `${a} entregas como puntos${b ? `, y ${b} nuevas como cuadrados` : ""}, con la curva que elegiste`, near: "cerca", far: "lejos",
      off: ["En las que conocía falla por", "En las nuevas falla por"], min: (v: number): string => `${v < 0.05 ? 0 : v.toFixed(1)} min`, start: "Cada punto es una entrega de la semana pasada: qué tan lejos era y cuánto tardó. Elige una curva.", go: "Traer las entregas de esta semana",
      notes: ["Ni siquiera mira la distancia. Falla en las viejas y en las nuevas.", "No toca todos los puntos, pero entendió la idea: más lejos, más tarde.", "Se aprendió de memoria la semana pasada, hasta sus accidentes. Con las nuevas, se pierde."],
    },
    downhill: {
      q: "¿Qué tan largo es tu paso?", strides: ["Muy corto", "Normal", "Enorme"], drawn: (n: number, open: boolean): string => `Un valle ${open ? "sin niebla" : "con niebla"}, después de ${n} pasos`, step: "Dar un paso", n: (n: number): string => (n === 1 ? "1 paso" : `${n} pasos`),
      start: "Solo ves el suelo bajo tus pies. Está inclinado: sabes hacia dónde se baja.", feel: (right: boolean, worse: boolean): string => (worse ? "Saltaste por encima del valle, ¡y ahora estás más arriba!" : `La pendiente dice: ve a la ${right ? "izquierda" : "derecha"}. Y es menos empinada que antes.`),
      home: (n: number): string => `Llegaste al fondo en ${n} pasos. Y nunca viste el valle entero.`, lost: (n: number): string => `En ${n} saltos te saliste del mapa. Cada uno te llevó más arriba.`, slow: (n: number): string => `${n} pasos, y todavía no vas ni por la mitad. Llegarías, pero mañana.`,
    },
    nights: {
      practice: "Las 20 preguntas que repites", exam: "Preguntas nuevas", drawn: (n: number, a: number, b: number): string => `Noche ${n}: ${a} en las preguntas que repites, ${b} en las nuevas`, night: (n: number): string => `Noche ${n}`, more: "Estudiar otra noche", stop: "Parar aquí",
      start: "Dos notas de 0 a 100 cada noche. ¿Cuál miras?", up: "Sigues aprendiendo: las nuevas también suben.", down: "Las que repites suben, y las nuevas bajan. ¿Una mala noche, o te las estás aprendiendo de memoria?", right: (n: number): string => `Noche ${n}: ¡era la mejor!`, off: (n: number, a: number, k: number, b: number): string => `En la noche ${n} tenías ${a} en las nuevas. La mejor fue la noche ${k}, con ${b}.`,
      why: "De ahí en adelante, solo te aprendiste esas 20 preguntas de memoria. Por eso se guarda una copia de la mejor noche.",
    },
    fences: {
      sheep: "Oveja", wolf: "Lobo", q: "¿Qué cercas pones?", fence: (n: number): string => `Cerca ${n}`, drawn: (a: number, b: number): string => `El campo con ${a} ovejas y ${b} lobos adentro`, start: "Deja las ovejas adentro y los lobos afuera. Las cercas son rectas.",
      state: (a: number, b: number): string => `${a === 1 ? "Hay 1 lobo adentro" : `Hay ${a} lobos adentro`}${b ? `, y ${b} ${b === 1 ? "oveja" : "ovejas"} afuera` : ""}.`, done: (n: number): string => `¡Listo, con ${n} cercas! Ninguna podía sola.`,
    },
    boost: {
      says: (a: number, b: number): string => `dices $${a}, vale $${b}`, off: "Fallas, en promedio, por", q: "¿Qué preguntas, para corregir?", start: (n: number): string => `Empiezas diciendo lo mismo para todos: $${n}, el promedio.`, after: (x: string, a: number, b: number): string => `«${x}» te llevó de $${a} a $${b}.${b >= a - 1 ? " Ya casi no ayuda: prueba otra." : ""}`,
      done: (n: number, off: number): string => `Con ${n} correcciones chicas, solo fallas por $${off}.`, many: "Que la máquina haga 20 más", n: (n: number): string => (n === 1 ? "1 corrección" : `${n} correcciones`),
    },
    clues: {
      q: "¿Qué pistas usas?", old: "Con los pedidos del mes pasado", now: "Con un pedido que entra ahora", of: (n: number): string => `${n} de 100`, start: "Sin pistas, es como lanzar una moneda. Elige las que ayudan.", late: "Cuidado: esa pista todavía no la tienes.", done: "Es lo mejor que puedes hacer con lo que sabes cuando entra el pedido.",
    },
    umbrella: {
      bag: "¿Qué llevas hoy?", q: "¿Cuándo sacas el paraguas?", from: (n: number): string => `Con ${n}% o más`, says: (n: number): string => `Dijo ${n}%`, rained: (a: number, b: number): string => `llovió ${a} de ${b} días`, with: "con paraguas", without: "sin paraguas", rain: "Llovió",
      extra: "Días que lo cargaste por nada", soaked: "Días que te mojaste", cost: "Molestia total", points: (n: number): string => `${n} puntos`, best: (n: number): string => (n === 1 ? "Es el mejor corte, si mojarte te molesta tanto como cargarlo." : `Es el mejor corte, si mojarte es ${n} veces peor que cargarlo.`),
      wet: (n: number, c: number): string => `Te mojaste ${n === 1 ? "1 día" : `${n} días`}${c > 1 ? `, y cada uno duele ${c} veces más` : ""}. Prueba con un número más bajo.`, heavy: (n: number): string => `Lo cargaste ${n} veces por nada. Prueba con un número más alto.`,
    },
    duel: {
      q: "¿Cuál te gusta más?", end: "Tu lista", list: "Lo que ya está en orden", start: "No tienes que poner notas. Solo elige.", so: (n: number): string => `Ya hay ${n} en orden.`, done: (n: number): string => `Con ${n} preguntas, los cinco quedaron en orden.`, why: "¿Habría sido igual de fácil ponerle a cada uno una nota de 0 a 100?", n: (n: number): string => (n === 1 ? "1 pregunta" : `${n} preguntas`),
    },
    shelf: {
      seen: (n: number): string => `las ven ${n} de 100`, sold: (n: number): string => `${n} vendidas`, total: (n: number): string => `Ventas de la semana ${n}, por cada 100 personas`, start: "De arriba abajo: desde la altura de los ojos hasta el suelo. ¿Cómo las ordenas la próxima semana?", sales: "Primero las más vendidas", fair: "Primero las que más compra la gente que las ve",
      same: "El mismo orden de antes. Las de arriba se vendieron más porque estaban arriba.", better: (n: number): string => `Ahora se venden ${n}.`, why: "Las favoritas de la gente estaban en el suelo, donde casi nadie miraba.", kept: "Queda igual, y ahora es verdad: las mejores están arriba.",
    },
    stalls: {
      start: (n: number): string => `Tienes ${n} almuerzos, y no conoces ninguno de los tres. ¿A dónde vas?`, never: "no has ido", tally: (a: number, b: number): string => `${a} ${a === 1 ? "bueno" : "buenos"} de ${b}`, truth: (n: number): string => `de verdad: ${n} de 100`, good: "¡Estaba rico!", bad: "Hoy no tuviste suerte.",
      end: (a: number, b: number): string => `${a} almuerzos buenos de ${b}.`, why: "Ir siempre al mejor era imposible: para saber cuál era, tenías que probar los otros.", you: "Tú", even: "Ir lo mismo a los tres", machine: "La máquina, en promedio", always: "Si lo hubieras sabido desde el primer día",
    },
    stencil: {
      q: "¿Qué plantilla pasas por encima?", photo: "La foto", map: "Dónde se enciende", found: (n: number): string => (n === 1 ? "Se enciende en 1 lugar." : `Se enciende en ${n} lugares.`), move: "Mover el dibujo", back: "Volver a su lugar", still: "El dibujo se movió, y la misma plantilla lo encontró otra vez. No tuvo que aprender nada.",
    },
    party: {
      drawn: (n: number): string => `Fotos y palabras, después de ${n} rondas`, start: "Cuatro fotos y cuatro palabras, todas mezcladas. Cada línea une una foto con su palabra.", going: "Cada foto se acerca a su palabra, y se aleja de las demás.", round: "Otra ronda", end: "Ahora cada foto está junto a su palabra. Busca algo que nadie había escrito:", q: "¿Qué buscas?",
      found: (x: string): string => `La foto más cercana es ${x}.`, why: "Nadie le puso una etiqueta: basta con mirar cuál está más cerca.",
    },
    develop: {
      q: "¿Qué le pides?", any: "Nada", steps: "¿En cuántos pasos?", n: (n: number): string => (n === 1 ? "1 paso" : `${n} pasos`), noise: (n: number): string => `Puntos, después de quitar ruido ${n} veces`, start: "Esto es puro ruido, como una tele sin señal. No hay ningún dibujo escondido.", going: "Quita un poco de ruido, vuelve a mirar y corrige.", clean: "Quitar ruido", other: "Empezar desde otro ruido",
      is: (x: string): string => `Salió: ${x.toLowerCase()}.`, free: "No pediste nada: con otro ruido, puede salir otro.", asked: "Con el mismo ruido, pero pidiendo algo, se va hacia ahí.", blur: "Es una mancha.", mix: "En un solo paso no puede decidirse, así que dibuja el promedio de todos los que conoce.",
    },
    upkeep: {
      lamp: "La luz: verde. Responde en una décima de segundo.", year: "Cuánto acierta, mes a mes", month: (n: number, v: number | null): string => (v === null ? `Mes ${n}: no lo sabes` : `Mes ${n}: acierta ${v} de cada 100`),
      start: "Acaba de empezar a trabajar. La luz está verde. Ahora deja pasar los meses.", quiet: "La luz sigue verde. Nadie se ha quejado. ¿Cómo le está yendo? No lo sabes.", fine: (v: number): string => `Acierta ${v} de cada 100. Todo bien, por ahora.`, worse: (v: number): string => `¡Acierta ${v} de cada 100! Y la luz sigue verde.`, taught: "Acaba de estudiar lo que pasó en este tiempo. Quedó como nuevo.",
      kept: (v: number, n: number): string => `Acertó ${v} de cada 100, en promedio, y le volviste a enseñar ${n === 1 ? "una vez" : `${n} veces`}.`, left: (v: number, z: number): string => `Acertó ${v} de cada 100, en promedio, y terminó el año en ${z}.`, how: "Miraste cada cierto tiempo, y no esperaste a que alguien se quejara.", why: "La luz estuvo verde todo el año: solo dice que responde, no que acierta.",
      next: "Pasar un mes", look: "Mirar cómo le va", teach: "Volver a enseñarle", at: (a: number, b: number): string => `Mes ${a} de ${b}`,
    },
    asof: {
      q: (n: number): string => `Es el minuto ${n}. ¿Qué dice el marcador?`, drawn: (x: string, n: number): string => `El partido, con sus marcadores: ${x}. Vas en el minuto ${n}`, start: "La parte gris todavía no ha pasado, aunque aquí la veas.", right: (n: number): string => `Eso es: fue lo último que se escribió, en el minuto ${n}.`,
      future: "¡Estás leyendo el futuro!", later: (a: number, b: number): string => `Ese gol fue en el minuto ${a}, y apenas vas en el ${b}.`, past: (n: number): string => `Ese ya era viejo: hubo otro gol en el minuto ${n}.`, over: "Tres momentos", done: (a: number, b: number): string => `${a} de ${b} bien.`, why: "La regla es siempre la misma: lo último que se escribió antes de ese momento.", n: (a: number, b: number): string => `${a} de ${b}`,
    },
    twins: {
      q: "¿Qué pista revisas?", how: "¿Cómo comparas?", mean: "Los promedios", rows: "Pedido por pedido", order: "Pedido", average: "Promedio", study: "Estudió", live: "Recibe hoy", alike: "Los promedios son iguales. ¿Con eso basta?", differ: (a: number, b: number): string => `No coinciden en ${a} de ${b} pedidos.`, same: "El mismo número en todos los pedidos.",
      blame: "Es esta", no: "Esta coincide en todos los pedidos. Prueba con otra.", found: (x: string): string => `Era «${x}».`,
    },
    shift: {
      week: (n: number): string => `Semana ${n}`, was: "El año pasado", now: "Esta semana", of: (a: number, b: number): string => `${a} → ${b}`, q: "¿Es el mismo público del año pasado?", levels: ["El mismo", "Está cambiando", "Ya es otro"], start: "De cada 100 personas que entran. Cada semana es un poco distinta: ¿cuándo es demasiado?", is: (v: string): string => `El número es ${v}.`,
      notes: ["Por debajo de 0.1 son los altibajos de siempre.", "Entre 0.1 y 0.25 algo se está moviendo. Échale una mirada.", "Por encima de 0.25 ya no es el mismo público. El modelo estudió otro."], next: "Otra semana", n: (a: number, b: number): string => `${a} de ${b}`,
    },
    labels: {
      q: (n: number): string => `¿Qué escribes en cada caja? Caben ${n} cosas.`, start: "Haces sopa cada semana y la congelas. En un mes, todas las cajas se van a ver iguales.", shut: "Cerrar el congelador", done: (a: number, b: number): string => `Puedes responder ${a} de ${b}.`, all: "Todo lo que necesitas para volver atrás, para repetirla y para saber qué falló.", some: "Lo demás no está escrito en ninguna parte, y nadie se acuerda.", n: (a: number, b: number): string => `${a} de ${b}`,
    },
    bake: {
      sugar: "Azúcar", time: "En el horno", bake: "Hornear", cake: "Pastel", recipe: "Receta", flour: "Harina", mark: "Nota", bags: ["bolsa vieja", "bolsa nueva"], start: (n: number): string => `Tienes ${n} intentos para encontrar el mejor pastel. Vas anotando todo.`, got: (v: number): string => `Sacó ${v} de 100. Cambia algo, y prueba otra vez.`, repeat: (v: number): string => `Tu mejor pastel sacó ${v}. Mañana vienen invitados: haz el mismo.`, twice: "Repetir el mejor",
      odd: (a: number, b: number): string => `¡La misma receta, y sacó ${b} en vez de ${a}!`, why: "Se había acabado la bolsa de harina, y abriste otra. Eso no estaba en tus notas, porque nadie lo había elegido.", n: (a: number, b: number): string => `${a} de ${b}`,
    },
    dials: {
      q: (n: number): string => `¿Cuáles ${n} instalas?`, start: "No puedes mirarlo todo. En un mes, cuatro cosas van a salir mal.", run: "Empezar el mes", day: (n: number, x: string): string => `Día ${n}, gracias a «${x}»`, never: (n: number): string => `Nadie lo notó en ${n} días`, blind: (n: number): string => `${n} días sin saberlo, sumando las cuatro.`, best: "Con tres no se puede mejor: uno para el servicio, uno para los datos y uno para el negocio.", more: "Se puede con menos. Cambia uno.", n: (a: number, b: number): string => `${a} de ${b}`,
    },
    counter: {
      item: (x: string, n: number): string => `${x} (${n} personas)`, ways: ["Antes de abrir", "Cuando lo piden", "Mitad y mitad"], happy: "Personas que se van contentas", thrown: "Lo que tiras", of: (a: number, b: number): string => `${a} de ${b}`, start: "Ahora lo haces todo antes de abrir. Cambia una cosa a la vez, y mira las dos barras.", best: "Es el mejor día que puedes tener.", why: "Lo que es igual para todos, antes. Lo que es distinto para cada persona, cuando lo pide. Y casi todo lo demás, mitad y mitad.",
    },
    feed: {
      q: "¿Cuál ves?", end: "Tu página, después de seis videos", start: "Una app nueva, que no te conoce. Elige el que más te guste.", going: "La página cambió un poco, para parecerse a ti. Elige otra vez.", again: "La misma app, pero el último lugar es siempre para otra cosa.", left: (a: number, b: number): string => (a === 1 ? `Queda solo 1 tema, de ${b}.` : `Hay ${a} temas en la página, de ${b}.`),
      never: (x: string): string => `Y nunca viste nada de ${x}. La app no sabe si te gusta, porque nunca te lo mostró.`, opened: "Y en algún momento los viste todos. Bastó con un solo lugar.", with: "Dejar un lugar para otra cosa", without: "Sin ese lugar", n: (a: number, b: number): string => `${a} de ${b} videos`,
    },
    pipes: {
      q: "¿Dónde pones el único filtro?", none: "En ninguna parte", filter: "filtro", dirty: "con barro", clean: "limpia", start: "Uno de los dos ríos trae barro cuando llueve.", rain: "Llueve", hit: (a: number, b: number): string => (a === 0 ? "A ninguna casa le llega barro." : a === b ? `Barro en las ${b} casas.` : `Barro en ${a} de ${b} casas.`), alone: "Lo que entra arriba les llega a todos.",
    },
    offices: {
      q: "El teléfono se corta durante tres clientes. ¿Qué hacen las taquillas?", call: "Nunca vender sin llamar", own: "Vender con su propia lista",
      asks: (at: number, seat: number): string => `Taquilla ${at}: asiento ${seat}`, down: "sin teléfono",
      sold: "vendido", taken: "ya está ocupado", no: "«vuelva más tarde»", twice: "vendido dos veces",
      start: "Las taquillas se llaman antes de cada venta. Elige qué pasa cuando no hay teléfono.",
      none: (n: number): string => `${n} clientes se fueron sin entrada.`, slow: "Pero ningún asiento se vendió dos veces: las dos listas siempre dicen lo mismo.",
      double: (n: number): string => (n === 1 ? "Un asiento quedó con dos dueños." : `${n} asientos quedaron con dos dueños.`), fast: "Pero nadie tuvo que esperar. Cuando volvió el teléfono, las listas se pusieron de acuerdo.",
    },
    mirrors: {
      q: "¿Qué copia miras?", ways: ["Cualquiera", "Siempre la misma", "La copia donde escribí", "Enviar solo si todas lo tienen"],
      second: (n: number): string => `Segundo ${n}`, copy: (n: number): string => `copia ${n}`, seen: "ahí está", not: "no está",
      notes: (late: number): string[] => [
        "Está, desaparece y vuelve. Nadie borró nada: cada vez le preguntas a una copia distinta.",
        "Tarda un poco en aparecer. Pero una vez que está, ya no vuelve a desaparecer.",
        "Siempre ves lo que escribiste. Puede que los demás todavía tengan que esperar.",
        `Todo el mundo lo ve desde el primer segundo. Pero el botón «enviar» te hizo esperar ${late} segundos.`,
      ],
    },
    heirs: {
      q: "¿Cuándo le dices al cliente «anotado»?", ways: ["Apenas lo escribo", "Cuando una copia lo tiene", "Cuando las dos lo tienen"], main: "Tu cuaderno", copy: (x: string): string => `Copia de ${x}`,
      order: "Nuevo pedido", burn: "El cuaderno se quema", takes: (n: number): string => `Cada pedido tarda ${n} s.`, hint: "Toma unos cuantos pedidos y luego quema el cuaderno.",
      lost: (n: number): string => (n ? `Se pierden ${n} pedidos.` : "No se pierde ningún pedido."),
      after: ["A esos clientes les habías dicho «anotado», y nadie más los había escrito.", "La copia que esperaste los tiene todos. Pasa a ser el nuevo cuaderno.", "Las dos copias los tienen todos. Pero cada pedido fue lento."],
    },
    drawers: {
      q: "¿Cómo repartes los pedidos?", ways: ["Por día", "Por cliente", "Mezclados"], then: "¿Qué necesitas ahora?", of: (x: string): string => `Todos los pedidos de ${x}`, on: (x: string): string => `Los pedidos del ${x}`, today: "Anotar los pedidos de hoy",
      drawer: (n: number): string => `Cajón ${n}`, open: (k: number, n: number): string => (k === 1 ? "Abres un solo cajón." : `Abres ${k} de los ${n} cajones.`), go: (k: number): string => (k === 1 ? "Van todos a un solo cajón." : `Van a ${k} cajones.`),
      hot: "Todo el mundo hace fila delante de él, y los otros cajones no tienen nada que hacer.", even: "El trabajo queda repartido.", one: "Todo lo que buscas está junto.", all: "Lo que buscas puede estar en cualquiera, así que miras en todos.",
      big: (x: string, n: number, of: number): string => `Pero mira qué lleno está: ${x} ocupa ${n} de los ${of} pedidos.`,
    },
    round: {
      q: "¿Quién atiende a cada invitado?", count: "Contando: 1, 2, 3, 1, 2, 3…", round: "El siguiente mesero alrededor de la mesa", waiter: "mesero", guest: "invitado, con el número de su mesero", changed: "cambió de mesero",
      drawn: (g: number, w: number, m: number): string => `Una mesa redonda con ${g} invitados y ${w} meseros. ${m} invitados cambiaron de mesero.`,
      start: { count: "Cuentas a los invitados uno por uno y le das un número a cada uno.", round: "Desde cada invitado, avanza como las agujas del reloj: lo atiende el primer mesero que encuentres." },
      add: "Llega un mesero nuevo", moved: (n: number, of: number): string => `${n} de los ${of} invitados cambian de mesero.`, chaos: "Casi toda la mesa tiene que empezar de nuevo con alguien que no conoce su pedido.", calm: "Solo los que están justo antes del nuevo. Nadie más lo nota.",
    },
    council: {
      q: "¿Cuántas personas hay en el grupo?", who: "Una tormenta parte el edificio en dos. ¿Quién queda del otro lado?", nobody: "nadie", can: "pueden decidir", cannot: (k: number, need: number): string => (k === 1 ? `no puede decidir: es 1 persona, y hacen falta ${need}` : `no pueden decidir: son ${k}, y hacen falta ${need}`),
      start: (need: number, n: number): string => `Con ${n} en el grupo, una decisión necesita ${need} votos. Manda a alguien al otro lado.`,
      one: "Solo un lado puede decidir.", tie: "Ningún lado puede decidir, así que todos esperan.", stands: (n: number, k: number): string => `Un grupo de ${n} puede seguir aunque ${k === 1 ? "le falte 1 persona" : `le falten ${k}`}.`,
    },
    closet: {
      q: "¿Cómo guardas los abrigos?", ticket: "Por número de ficha", list: "Con un catálogo", ask: "¿Qué te piden?",
      look: "Abrigos que tienes que mirar", of: (n: number, of: number): string => `${n} de ${of}`, leave: "Datos que anotas por cada abrigo", notes: (n: number): string => String(n),
      direct: "Con el número vas directo. Las dos formas sirven igual de bien.", everything: "Un número no te dice cómo es el abrigo. Los miras uno por uno.", catalog: "El catálogo te dice cuáles son. Pero alguien tiene que llenarlo con cada abrigo que entra.",
    },
    tabs: {
      q: "¿Qué pestañas le pones al cuaderno?", times: (n: number): string => (n === 1 ? "una vez al mes" : `${n} veces al mes`), read: "Páginas que pasas al mes", written: "Líneas que escribes al mes",
      start: (n: string): string => `Sin pestañas, cada pregunta es pasar todas las páginas. Y hay ${n} líneas nuevas al mes.`, good: "Esta pestaña ahorra mucho más de lo que cuesta.", waste: (n: string): string => `Esta no ahorra casi nada, y son ${n} líneas más que escribir cada mes.`, off: "Sin ella, esa pregunta vuelve a ser pasar todas las páginas.",
      best: "Esa es la mejor mezcla.", why: "Cada pestaña que dejaste ahorra más de lo que cuesta.",
    },
    statement: {
      q: "¿Qué guardas?", only: "Solo lo que queda", every: "Cada movimiento", ask: "¿Qué quieres saber?", day: "Día", move: "Movimiento", left: "Queda",
      unknown: "No se puede saber.", gone: "Cada número nuevo borró el anterior.",
    },
    unwind: {
      later: "todavía no", booked: (n: number): string => `reservado, pagaste $${n}`, failed: (x: string): string => x, undone: "cancelado", start: "Tres reservas, en tres empresas distintas. Hazlas de una en una.", book: "Hacer la siguiente reserva", leave: "Dejarlo así",
      broke: (n: number): string => `El viaje no se puede hacer, y ya pagaste $${n}. ¿Qué haces?`, stuck: (n: number): string => `Pagaste $${n} por un viaje que no puedes hacer.`, nobody: "Ninguna empresa sabe de las otras, así que nadie lo va a deshacer por ti.",
      retry: "La aerolínea no contesta. Prueba otra vez: una cancelación tiene que quedar hecha, las veces que haga falta.", clean: "Todo quedó cancelado.", fee: (n: number): string => `No es como si no hubiera pasado nada: la aerolínea se quedó con $${n}. Pero nada quedó a medias.`,
    },
    errand: {
      think: (n: number): string => `Crees que hay que buscar ${n} números.`, count: (n: number): string => `Los contaste: son ${n}.`, one: "Buscarlos uno por uno", all: "Copiar toda la guía", about: (n: number): string => `unos ${n} min`, took: (n: number): string => `tardaste ${n} min`,
      q: "¿Qué haces?", start: "Elige lo más rápido, con lo que sabes.", first: "Contarlos primero", good: "Lo más rápido.", why: "La misma guía y la misma regla. Solo cambió la cuenta.",
      lucky: (n: number): string => `Fue lo más rápido. Pero no podías saberlo: eran ${n}, no los que creías.`, were: (n: number): string => `¡Eran ${n}!`, blind: "Elegiste bien con lo que creías. Lo que estaba mal era la cuenta.", silly: "Lo sabías, y aun así fuiste uno por uno.",
    },
    doors: {
      q: "¿Quién cuida que veas solo lo tuyo?", screen: "Cada pantalla", table: "La tabla misma", open: (x: string): string => `Eres la ${x}. ¿Qué pantalla abres?`, of: (x: string): string => `de la ${x}`,
      leak: (n: number): string => `Estás viendo ${n} filas que no son tuyas.`, forgot: "Quien hizo esta pantalla olvidó filtrar.", held: "Solo lo tuyo.", anyway: "Esta pantalla también olvidó filtrar. Pero la tabla entrega solo lo que es tuyo.", fine: "Solo lo tuyo: esta pantalla sí se acordó de filtrar.",
    },
    doorway: {
      q: "El pasillo está ocupado. ¿Qué hace el pintor?", wait: "Hacer fila hasta que se vacíe", quit: (n: number): string => `Rendirse a los ${n} s y volver luego`, at: (n: number): string => `${n} s`,
      start: (slow: number, from: number): string => `Pasa una persona por segundo. Alguien con cajas tarda hasta el segundo ${slow} en cruzar. En el segundo ${from}, el pintor necesita el pasillo vacío.`,
      stuck: (n: number, s: number): string => `${n} personas tuvieron que parar. La que más esperó, ${s} s.`, line: "Nadie puede pasar por delante del pintor, así que todos esperan a la persona de las cajas.", small: "Cada intento frena a pocos, y por un momento. Al final el pintor lo logra.",
    },
    tray: {
      q: "¿Quién decide qué va en el mostrador?", mine: "Yo", last: "Lo último que pidieron", choose: (n: number): string => `Elige ${n} para el mostrador:`, orders: "Los pedidos, uno por uno", near: "mostrador", far: "del fondo", open: "Abrir la tienda",
      start: "Lo que no está en el mostrador hay que ir a buscarlo al fondo.", rule: "El mostrador empieza vacío. Lo que piden se queda ahí, y lo que nadie pide hace más tiempo vuelve al fondo.",
      done: (a: number, b: number, s: string): string => `${a} de ${b} estaban en el mostrador. En total, ${s} segundos.`, none: (s: string): string => `Con el mostrador vacío serían ${s}.`, lru: "No tuviste que adivinar nada. La primera vez siempre es lenta, y después aprende solo.",
    },
    rail: {
      q: "¿Dónde dejas los pedidos?", rail: "En un riel", book: "En un libro", orders: "Pedidos", next: "El siguiente", nothing: "nada todavía",
      start: "La cocina y las cuentas necesitan los pedidos. Haz que tomen algunos.", taken: "Quien toma un papel se lo queda. En la cocina es ideal: nadie hace el mismo plato dos veces.", empty: "Los cinco están tomados, una vez cada uno. Pero para las cuentas faltan los que tomó la cocina.", kept: "Leer no quita nada. Cada persona tiene su marcador, y va a su ritmo.", all: "Los tres leyeron los cinco. Y mañana puede llegar alguien nuevo y empezar por el número 1.",
    },
    presses: {
      q: "¿Qué dice el mensaje?", ways: ["Solo la cantidad", "Un número nuevo cada vez", "Siempre el mismo número"], phone: "Tu teléfono", gets: (x: string): string => `${x} recibió`, idle: "Todavía no envías nada", sent: (n: number, id: string): string => `Enviar $${n}${id && `, pago ${id}`}`, lost: "sin respuesta", ok: "listo",
      start: (x: string, n: number): string => `Vas a enviarle $${n} a ${x}. Hoy la red anda mal.`, unsure: "¿Llegó o no llegó? Desde tu teléfono no se puede saber.", paid: (x: string, n: number): string => `${x} recibió $${n}.`, send: "Enviar", resend: "Enviar otra vez",
      notes: ["Cada vez que apretaste fue otro pago. El dinero sí llegaba: lo que se perdía era la respuesta.", "Para el banco, un número nuevo es un pago nuevo. No sirve de nada.", "El banco vio que ya tenía el pago 812, y solo repitió la respuesta. Ahora puedes apretar sin miedo."],
    },
    redial: {
      q: "Está ocupado. ¿Cuándo vuelven a llamar todos?", ways: ["Enseguida", "A los 1, 2, 4, 8 minutos", "Lo mismo, pero al azar"], drawn: (n: string, m: number): string => `${n} llamadas en ${m} minutos`, minute: (n: number): string => `min ${n}`, can: (n: number): string => `línea: ${n} por minuto`, reached: "Lograron hablar", of: (a: number, b: number): string => `${a} de ${b}`, calls: "Llamadas en total",
      notes: ["Llaman todos a la vez, todo el tiempo. El personal se pasa el día diciendo «está ocupado», y casi no atiende a nadie.", "Esperan más, pero todos esperan lo mismo. Vuelven juntos, en oleadas, y chocan otra vez.", "Cada quien vuelve en un momento distinto. La ola se deshace, y hay lugar para todos."],
    },
    refill: {
      left: (a: number, b: number): string => `Tu tarjeta: ${a} de ${b} créditos`, start: (n: number): string => `La tarjeta empieza llena, y recibe ${n} créditos cada minuto. Juega como quieras.`, full: "Está llena. Esperar más no agrega nada.", filled: (n: number): string => `${n} créditos más.`, played: "Adelante. Mientras tengas créditos, puedes jugar uno tras otro.", broke: "Te lo gastaste todo de golpe. Se puede: ahora juegas al ritmo en que se llena.", no: "No te alcanza.", back: (n: number): string => `Vuelve en ${n} ${n === 1 ? "minuto" : "minutos"}.`, play: (x: string, n: number): string => `${x} (${n})`, wait: "Esperar un minuto",
    },
    door: {
      q: "¿Qué haces en la puerta?", all: "Dejar entrar a todos", limit: (n: number): string => `Solo ${n} esperando`, before: "Estás por abrir", after: (n: number): string => `A los ${n} minutos`, line: (n: number): string => `${n} esperando`, eaten: "Comieron a tiempo", wasted: "Platos para gente que ya se fue", no: "«Lo siento, está lleno»",
      start: (a: number, b: number, m: number): string => `Cada ${m} minutos llegan ${a} personas, y puedes cocinar para ${b}. Tras una hora de espera, se van.`, grows: "Todos comen a tiempo. Pero mira la fila.", late: "La cocina prepara platos para gente que ya no está.", busy: "Trabaja a tope, y nadie come.", lost: "Entraron todos. Y desde que la fila se hizo tan larga, no ha comido nadie.", calm: "Quien entra come a tiempo. Los demás lo saben enseguida, y van a otro lugar.", steady: "La cocina nunca dejó de servir para algo. Eso se logra diciendo que no.", next: (n: number): string => `${n} minutos más`,
    },
    lanes: {
      q: (a: number, b: number): string => `Carrito ${a} de ${b}: ¿a qué caja?`, done: "Ya están todos en fila", cart: (n: number): string => (n === 1 ? "minuto en la caja" : "minutos en la caja"), lane: (n: number): string => `Caja ${n}`, min: (n: number): string => `${n} min`, here: "Esta", mine: "Tu fila más larga", turns: "Uno a cada una, por turnos", short: "Siempre a la fila más corta",
      start: "Tú diriges a la gente. Que ninguna fila se haga muy larga.", best: "No se puede hacer mejor.", why: "Por turnos, los tres carritos grandes caen en la misma fila. Cuenta carritos, y no mira qué llevan.",
    },
    allowance: {
      spent: "Minutos de fallas este mes", of: (a: number, b: number): string => `${a} de ${b}`, week: (n: number): string => `Semana ${n}`, nothing: "nada nuevo", min: (n: number): string => `${n} min`, over: "Te pasaste.", broke: "Ahora toca arreglar, no lanzar.", done: (a: number, b: number): string => `Lanzaste ${a} y te sobraron ${b} minutos.`, best: "Es lo máximo que se puede lanzar sin pasarse.", more: "Cabía uno más. Que sobren minutos no es un premio.", may: (n: number): string => `Si lo lanzas, cuenta con ${n} minutos de fallas.`, launch: "Lanzarlo", wait: "Dejarlo para después",
    },
    rewind: {
      q: "¿Cómo te preparaste?", when: "¿A qué hora es el incendio?", kept: "Guardado", lost: "Trabajo perdido", shut: "Tienda cerrada", h: (n: number): string => (n === 0 ? "nada" : n < 1 ? `${Math.round(n * 60)} min` : `${n} h`), cost: "Costo cada mes", a: (n: number): string => `$${n}`, drawn: (a: number, b: number): string => `${a} horas de trabajo perdidas y ${b} horas de cierre`,
    },
    cross: { seen: (a: number, b: number): string => `Has visto ${a} de ${b} combinaciones.` },
    panels: {
      q: "¿Dónde miras?", views: ["El reloj de la pared", "El camino de una entrega", "Las notas del repartidor"], min: (n: number): string => `${n} min`, usual: (a: number, b: number): string => `${a} min (normal: ${b})`,
      not: ["Pero no dice dónde.", "Pero no dice por qué.", "Pero sin los otros dos, no habrías sabido qué notas leer."],
    },
    tank: {
      q: "¿Cómo se reparte el agua?", ways: ["Un tanque para todos", "Un tanque, con un límite cada uno", "Un tanque por departamento"], day: "¿Qué día es?", normal: "Un día normal", of: (a: number, b: number): string => `${a} de ${b} litros`, costs: (n: number): string => `$${n} al mes por departamento.`, quiet: "Todos tienen lo que necesitan.", dry: (n: number): string => `Alguien se bebe el tanque, y a ${n} no les alcanza.`, fair: "Cada quien tiene su parte asegurada, y a quien pide más le toca lo que sobra.", alone: "Lo que haga uno no toca a nadie más. Pero pagas cuatro tanques, y casi siempre están medio vacíos.",
    },
    hold: {
      what: "¿Qué encargas?", q: "¿Cómo te enteras de que está listo?", ways: ["Me quedo en la línea", "Llamo cada 10 s", "Dejo mi número"], open: "Línea ocupada", asks: "Veces que preguntas", knows: "Te enteras a los", s: (n: number): string => (n < 60 ? `${n} s` : n % 60 ? `${Math.floor(n / 60)} min ${n % 60} s` : `${n / 60} min`), never: "no te enteras",
      cut: (n: number): string => `La llamada se corta a los ${n} segundos.`, again: "El pastel iba en camino, y no lo sabes. Así que llamas y encargas otro.", fine: "Rápido y simple. Para algo corto, no hay nada mejor.", silly: "Estaba listo mucho antes de que preguntaras.", asked: "Nunca se corta. A cambio, casi siempre te dicen «todavía no».", much: "Funciona, pero para dos segundos es demasiado trámite.", called: "Nadie espera y nadie pregunta. Pero necesitas un número donde te puedan llamar.",
    },
    checkup: {
      station: "Estación", asks: ["¿Ocupado?", "¿Fila?", "¿Roto?"], look: "mirar", start: "Los platos salen tarde. Toca para mirar, y di qué estación tiene la culpa.", q: "¿Quién tiene la culpa?", yes: (x: string, n: number): string => `${x}. Miraste ${n} ${n === 1 ? "vez" : "veces"}.`, no: (x: string): string => `No es «${x}».`, hint: "Estar ocupado no es malo: es trabajar. Busca dónde hay cosas esperando.",
    },
    kiosk: {
      sign: "El cartel de la entrada: «Para pasteles, ve a un puesto abierto que diga PASTELES»", right: "Dice PASTELES", wrong: "Dice PASTELES 2", open: "Abierto", shut: "Preparándose", gets: (n: number): string => `${n} ${n === 1 ? "cliente" : "clientes"}`, some: (n: number): string => (n === 1 ? "Van todos a un solo puesto." : `Se reparten entre ${n} puestos.`), nobody: "Nadie recibe clientes.", all: "Los tres dicen PASTELES y están abiertos.", miss: "Los demás pueden tener los mejores pasteles del pueblo. El cartel no manda a nadie allí.", quiet: "Y no hay ningún error en ninguna parte: solo una lista vacía.",
    },
    stock: {
      q: "¿Dónde hay copias?", ways: ["Solo en la imprenta", "En una librería por ciudad", "Y en un depósito en el medio"], orders: "Los pedidos, uno por uno", from: ["de la librería", "del depósito", "de la imprenta"], order: (x: string): string => `Pedir desde ${x}`, trips: "Viajes a la imprenta", of: (a: number, b: number): string => `${a} de ${b}`, wait: "Espera promedio", days: (n: number): string => `${n} ${n === 1 ? "día" : "días"}`,
      start: "Todo el mundo quiere el mismo libro. Toca una ciudad para pedirlo, más de una vez.", all: "Cada pedido sale de la imprenta. Está lejos, y hace todo el trabajo.", first: "Ahí nadie lo había pedido: viene de la imprenta. La librería se queda con una copia para quien venga después.", shelf: "Estaba en el estante. La imprenta ni se entera.", depot: "La librería no lo tenía, pero el depósito sí: ya lo había pedido otra ciudad. La imprenta descansa.",
    },
    upload: {
      q: "¿Cómo lo envías?", whole: "Todo de una vez", parts: (n: number): string => `En ${n} partes`, minute: "Un minuto más", drop: "Se corta la red", there: "Ya llegó", sent: "Enviado hasta ahora", of: (a: string, b: string): string => `${a} de ${b} MB`, mb: (a: string): string => `${a} MB`,
      start: (a: string, b: number): string => `Un video de ${a} MB sube desde un autobús, ${b} MB por minuto. Corta la red cuando quieras.`, going: "Va subiendo.", lucky: "Se cortó la red y no perdiste nada: esa parte acababa de llegar.", zero: "De vuelta a cero.", one: "Era una sola pieza, y media pieza no sirve.", lost: (a: string): string => `Pierdes ${a} MB.`, rest: "Solo la parte que iba en camino. Las otras ya están allá.", end: "Llegó.", cost: (a: string, b: string): string => `Enviaste ${a} MB, para un video de ${b}.`,
    },
    filing: {
      q: "¿Cómo los guardas?", place: "Cada uno en su lugar", first: "Primero en una bandeja", tray: "Bandeja", empty: "vacía", pack: (n: number): string => `Paquete ${n}`, cabinet: "Archivador, en orden", trips: "Viajes al archivador", places: "Lugares donde buscar un papel", again: "Papeles copiados otra vez", next: (n: number): string => `Guardar el papel ${n}`, join: "Juntar los paquetes",
      start: (n: number): string => `Llegan ${n} papeles en cualquier orden. El archivador está al final del pasillo.`, each: "Un viaje por cada papel. A cambio, hay un solo lugar donde buscarlo.", pile: (n: number): string => `La bandeja está aquí al lado. Cuando tiene ${n} papeles, los ordenas y los llevas todos juntos.`, many: (a: number, b: number): string => `Solo ${a} viajes. Pero un papel puede estar en cualquiera de los ${b} paquetes.`, merged: (n: number): string => `Otra vez hay un solo lugar donde buscar. El precio: los ${n} papeles se copiaron una vez más.`,
    },
    lamps: {
      drawn: (a: number, b: number): string => `${a} de ${b} luces encendidas`, write: "Gente que viene a la fiesta", add: (x: string): string => `Viene ${x}`, ask: "Alguien toca la puerta. ¿Está en la lista?", is: (x: string): string => `¿${x}?`,
      start: "La lista no tiene nombres. Cada persona enciende dos luces, siempre las mismas dos. Agrega a algunas, y después pregunta.", names: (n: number): string => `${n} ${n === 1 ? "persona" : "personas"} en la lista, y ningún nombre escrito. Ahora pregunta por alguien.`, no: (x: string): string => `${x}: no, seguro.`, none: "Todas las luces están apagadas: no has agregado a nadie.", off: "Una de sus dos luces está apagada. Si estuviera en la lista, estaría encendida.", maybe: (x: string): string => `${x}: quizás.`, right: "Sus dos luces están encendidas, y es verdad: está en la lista. Nunca se olvida de nadie.", wrong: "Sus dos luces están encendidas, ¡pero las encendieron otras personas! Esta vez se equivoca. Por eso dice «quizás».",
    },
    watches: {
      watch: (x: string): string => `El reloj de ${x}`, right: "Bien", fast: (n: number): string => `${n} minutos adelantado`, q: "¿Cómo ordenas los mensajes?", time: "Por la hora de cada uno", count: "Por un número: el último que viste, más uno", nth: (n: number): string => `n.º ${n}`,
      wrong: "Hay respuestas antes de la pregunta.", why: (x: string): string => `${x} escribió primero, pero ese reloj pone una hora más tarde.`, number: "Nadie mira la hora. Si contestas el número 1, el tuyo es el 2, diga lo que diga tu reloj.", fine: "Tiene sentido, porque los dos relojes marcan lo mismo. Ahora adelanta uno.",
    },
    rumor: {
      size: "¿Cuánta gente trabaja aquí?", q: "¿Cómo viaja la noticia?", calls: "Una persona llama a todas", tells: (n: number): string => `Cada una le cuenta a otras ${n}`, of: (a: number, b: number): string => `${a} de ${b}`, know: "Ya lo saben", minutes: "Minutos", next: "Un minuto más", jump: "Ir al final",
      start: "Una persona sabe que hoy la oficina cierra temprano. Cada llamada toma un minuto.", slow: (n: number): string => `Una llamada por minuto. Esto va a tardar ${n} minutos.`, spreads: "Quienes lo saben se lo cuentan a otras personas, al azar. Al minuto siguiente hay mucha más gente contándolo.", end: (n: number): string => `Todo el mundo lo sabe a los ${n} minutos.`, ill: "Y si esa persona se enferma, nadie se entera de nada.", nobody: "No había nadie a cargo. Prueba con diez veces más gente: casi no tarda más.",
    },
    pen: {
      nap: (x: string): string => `${x} se duerme durante…`, min: (n: number): string => `${n} minutos`, q: "¿Qué acepta el cuaderno?", any: "Lo que le escriban", looks: "Solo el lápiz más alto hasta ahora", at: (n: number): string => `min ${n}`,
      takes: (x: string, n: number, k: number): string => `Le prestan un lápiz a ${x} por ${n} minutos: el número ${k}.`, sleeps: (x: string): string => `${x} se duerme en medio de la suma.`, next: (x: string, k: number): string => `Se acabó el tiempo. Ahora se lo prestan a ${x}: número ${k}.`, puts: (x: string, n: number): string => `${x} escribe: «total, $${n}».`, wakes: (x: string, n: number): string => `${x} despierta, cree que no pasó el tiempo, y escribe: «total, $${n}».`, no: (a: number, b: number): string => `El cuaderno: «¿Lápiz ${a}? Ya vi el ${b}. No».`, back: (x: string, n: number): string => `${x} despierta, escribe «total, $${n}» y devuelve el lápiz.`, reads: (x: string, k: number, a: number, b: number): string => `${x} recibe el lápiz ${k}, lee los $${a}, y escribe: «total, $${b}».`,
      says: "Al final el cuaderno dice", gone: (x: string): string => `Se perdió el trabajo de ${x}.`, why: (x: string): string => `Y ${x} no hizo trampa: cuando duermes no te enteras de que se acabó tu tiempo.`, stays: "Quien llega tarde queda fuera. No puedes evitar que alguien despierte tarde; el cuaderno sí puede decir que no.", fine: (x: string): string => `${x} despertó a tiempo, así que no pasa nada. Ahora prueba una siesta más larga.`,
    },
    tunnel: {
      q: "¿En qué minuto cuentas cada uno?", arrives: "Cuando te llega", happened: "Cuando lo enviaron", wait: "¿Cuánto esperas a los que llegan tarde?", min: (n: number): string => (n === 0 ? "Nada" : `${n} min`), of: (a: number, b: number): string => `${a} contados, ${b} reales`,
      crowd: (x: string): string => `A las ${x} parece que hay una multitud.`, train: "Es un tren que sale de un túnel: sus teléfonos envían todo junto. Los minutos de antes parecen vacíos.", missed: (n: number): string => `Faltan ${n}.`, closed: "Llegaron cuando su minuto ya estaba cerrado.", all: "Todos los minutos están bien.", price: (n: number): string => `El precio: cada uno lo sabes ${n} minutos después.`,
    },
    mailbox: {
      q: "¿Cómo te enteras?", every: (n: number): string => `Bajo cada ${n} minutos`, bell: "Tocan el timbre", drawn: (a: number, b: number): string => `${a} paquetes y ${b} viajes en una hora`, at: (n: number): string => `min ${n}`, parcel: "llega un paquete", trip: "bajas", trips: "Veces que bajas", empty: "Veces que bajas por nada", longest: "Lo máximo que espera un paquete", min: (n: number): string => `${n} min`,
      seldom: "Bajas poco. Pero un paquete puede estar abajo un buen rato y no lo sabes.", often: "Te enteras pronto, y casi siempre bajas por nada.", rings: "Bajas una vez por paquete, justo a tiempo. A cambio, alguien tiene que poner un timbre y cuidar que funcione.",
    },
    nearby: {
      where: "¿Dónde estás?", q: "¿Qué pizzerías mides?", ways: ["Todas", "Las de mi cuadro", "Mi cuadro y los de alrededor"], drawn: (a: number, b: number): string => `Un mapa con ${b} pizzerías, ${a} de ellas medidas`, me: "tú", found: "la más cercana que encontraste", closer: "una más cercana", measured: "Distancias que mides", of: (a: number, b: number): string => `${a} de ${b}`, nearest: "La más cercana que encontraste", none: "ninguna", m: (n: number): string => `${n} m`,
      all: "No te puedes equivocar, y mediste toda la ciudad para una pizza.", across: (n: number): string => `Había una a ${n} m.`, line: "Está justo al otro lado de la línea, en el cuadro de al lado, y ahí no miraste.", around: "Mides unas pocas, y la línea ya no importa.", lucky: "Mides muy pocas, y está bien. Ahora ponte junto a la línea.",
    },
    badges: {
      q: "¿Qué mira la puerta?", ways: ["Que tengas una tarjeta", "Que tu tarjeta abra esta puerta", "Y que recepción diga que aún vale"], who: "Quién", in: "entra", out: "no", wrong: (n: number): string => (n === 0 ? "Cada quien va donde le toca." : n === 1 ? "Alguien entra donde no debe." : `${n} veces entra alguien donde no debe.`),
      notes: ["Saber quién es alguien no te dice qué puede hacer.", "Una de esas personas dejó de trabajar aquí esta mañana. Pero su tarjeta sigue diciendo que sí, y la puerta no le pregunta a nadie.", "El precio: la puerta llama a recepción cada vez que se abre."],
    },
    cipher: {
      key: (n: number): string => `Llave: ${n}`, less: "Una llave más chica", more: "Una llave más grande", write: "Tú escribes", travels: "Lo que ve todo el mundo", with: (n: number): string => `Con la llave ${n} dice`, steal: "Alguien encuentra el papel", next: "Probar la llave siguiente",
      start: "Cada letra avanza los lugares que dice la llave. Leo la sabe, y las hace retroceder.", no: "Eso no significa nada.", found: (n: number): string => `Lo leyó en el intento número ${n}.`, why: "Solo hay 25 llaves. Que sepan cómo se hace no es el problema: el problema es que haya tan pocas.",
    },
    rollout: {
      which: "¿Qué receta nueva pruebas?", q: "¿Quién la recibe primero?", everyone: "Todo el mundo a la vez", few: (n: number): string => `${n} de cada 100`, drawn: (a: string, b: string, c: number): string => `${a} de ${b} personas la probaron, y ${c} se quejan`, dot: (n: number): string => `Cada cuadrito son ${n} personas. En rojo, las que se quejan.`, now: "Quejas", always: "Con la receta de siempre habría",
      start: (n: string): string => `Esta noche cenan ${n} personas. No sabes si la receta nueva es buena.`, serve: (n: number): string => (n === 100 ? "Dársela a todo el mundo" : `Dársela a ${n} de cada 100`), back: "Volver a la de siempre", many: (a: number, b: number): string => `${a} quejas, cuando lo normal serían ${b}. ¿Qué haces?`, go: "Las mismas quejas de siempre. Puedes seguir.", stopped: "Paraste a tiempo.", only: (a: string, b: string): string => `${a} personas cenaron mal, de ${b}.`, nothing: "La receta no tenía nada malo.", same: "Las quejas eran las de siempre. Compara antes de volver atrás.", sick: (n: string): string => `${n} personas cenaron mal.`, late: "La receta es la misma. Lo que cambia es cuánta gente la había probado cuando te enteraste.", out: "Ya está para todos, y salió bien.", happy: "Ir poco a poco no te costó nada.",
    },
    maze: {
      q: "¿Quién busca el camino?", alone: "Tú, por tu cuenta", group: "Un grupo que se reparte", minutes: "Minutos", long: "Largo del camino encontrado", steps: (n: number): string => `${n} pasos`, next: "Un minuto más", jump: "Ir al final", drawn: (n: number, path: number): string => `Un laberinto visto desde arriba. ${n} cuadros recorridos${path ? `, y un camino de ${path} pasos` : ""}`,
      start: { alone: "De A a B, un cuadro por minuto. Siempre sigues hasta el final del pasillo, y vuelves si no hay salida.", group: "En cada cruce el grupo se reparte, y todo el mundo avanza a la vez." }, deep: "Sigues, laberinto adentro.", back: "No tenía salida. Vuelves hasta el último cruce.", wave: (n: number): string => `Ya pasaron por todo lo que está a ${n} ${n === 1 ? "paso" : "pasos"} de A, o menos.`,
      found: (n: number): string => `Un camino de ${n} pasos.`, longer: (n: number): string => `Saliste, pero no es el más corto: hay uno de ${n}. Te quedaste con el primero que apareció.`, shortest: "Y tiene que ser el más corto: ya habían pasado por todo lo que está más cerca.",
    },
    dress: {
      q: "¿Qué reglas hay?", usual: "Las de siempre", order: "Lo que ya te pusiste, en orden", left: "Lo que falta", ready: "listo", waits: (n: number): string => (n === 1 ? "espera 1 cosa" : `espera ${n} cosas`),
      start: "Toca lo que te pones primero. Cada cosa dice cuántas otras espera.", no: (x: string): string => `${x}: todavía no.`, first: (x: string): string => `Antes: ${x}.`, less: (x: string): string => `${x}: ya está. Mira a cuál le falta una cosa menos.`, end: "Listo, ya te vestiste.", other: "Hay otros órdenes que también sirven. Prueba otro.", stuck: "No puedes seguir.", loop: (x: string): string => `Cada una de estas espera a otra: ${x}. No hay ningún orden que sirva, y no es culpa tuya.`,
    },
    captains: {
      q: "Cuando dos equipos se juntan, ¿quién sigue a quién?", any: "El primer equipo sigue al segundo", small: "El equipo más chico sigue al más grande", drawn: "Quién sigue a quién, desde quien manda hacia abajo", captain: "manda", follows: (x: string): string => `sigue a ${x}`, teams: "Equipos", far: "Lo más lejos de quien manda", steps: (n: number): string => (n === 1 ? "1 paso" : `${n} pasos`),
      join: (a: string, b: string): string => `Juntar el equipo de ${a} con el de ${b}`, joined: (a: string, b: string): string => `${a} y ${b} ya están en el mismo equipo. Cambió una sola persona: no hubo que avisarle a nadie más.`, ask: (x: string): string => `Preguntarle a ${x} quién manda`,
      start: "Ocho personas, ocho equipos de una. Cada quien manda en el suyo.", chain: "Una fila larga. Quien está abajo tiene que preguntar hasta arriba.", flat: "La misma gente y las mismas uniones, y todo el mundo está cerca de quien manda.", took: (x: string, n: number): string => `${x} dio ${n} ${n === 1 ? "paso" : "pasos"}.`, learnt: "Y toda la gente a la que le preguntó en el camino ahora sigue directo a quien manda. Pregunta otra vez.", now: "Solo costó mucho la primera vez.",
    },
    journey: {
      drawn: (x: string): string => `Un mapa con el precio de cada tramo. El viaje pasa por ${x}`, paid: "Has pagado", start: (a: string, b: string): string => `Ve de ${a} a ${b} gastando lo menos posible. Elige a dónde vas primero.`, at: (x: string): string => `Estás en ${x}. ¿Y ahora?`, go: (x: string, n: number): string => `A ${x}, $${n}`, nowhere: "Desde aquí no hay a dónde seguir. Prueba otra vez.",
      right: "Ese es el más barato.", how: "¿Miraste todo el mapa? Con seis lugares se puede. Con un millón, hace falta un método.", there: (n: number): string => `Llegaste, pero hay un viaje de $${n}.`, tempt: "El primer boleto más barato, o el viaje con menos paradas, puede salirte más caro al final.", show: "Mostrar", seen: (x: string): string => `${x}.`,
    },
    stairs: {
      ways: "Formas que encontraste", drawn: (a: number, b: number): string => `Estás en el escalón ${a} de ${b}`, start: (n: number): string => `${n} escalones, y subes de a uno o de a dos. Sube, y después sube de otra forma.`, at: (n: number): string => (n === 1 ? "Falta 1 escalón." : `Faltan ${n} escalones.`), jump: (n: number): string => (n === 1 ? "Subir 1 escalón" : "Subir 2 escalones"), one: (n: number): string => `Llegaste arriba. ${n === 1 ? "Falta 1 forma" : `Faltan ${n} formas`}.`, twice: "Llegaste arriba, pero así ya habías subido. Prueba otra forma.",
      all: (n: number): string => `Son todas: ${n}.`, more: "Con 10 escalones habría 89. Eso no lo quieres hacer a mano.",
    },
    coins: {
      q: "¿Qué monedas hay?", left: "Falta dar", given: "Las monedas que diste", coin: (n: number): string => `${n}¢`, you: "Tú", big: (x: string): string => `Siempre la más grande: ${x}`, best: "Lo mínimo posible", n: (n: number): string => (n === 1 ? "1 moneda" : `${n} monedas`),
      start: (n: number): string => `Da ${n}¢ con la menor cantidad de monedas.`, go: "¿Y la siguiente?", great: "No se puede con menos.", fewer: (n: number): string => `Se puede con ${n}.`, works: "Y con estas monedas, «siempre la más grande» acierta.", fails: "Y «siempre la más grande» aquí se equivoca. Una moneda menos, y la regla deja de servir.",
    },
    cats: {
      floor: "El piso, visto desde arriba", cell: (r: number, c: number, has: boolean): string => `Fila ${r}, columna ${c}${has ? ": un gato" : ""}`, seated: "Gatos en su lugar", of: (a: number, b: number): string => `${a} de ${b}`, moves: "Movimientos que hiciste",
      start: (n: number): string => `Toca un cuadro para poner un gato. Hay ${n} gatos. Ven por la fila, la columna y las diagonales.`, fine: (n: number): string => `Están tranquilos. ${n === 1 ? "Falta 1" : `Faltan ${n}`}.`, see: (n: number): string => (n === 1 ? "Dos se están viendo." : `Hay ${n} parejas que se ven.`), undo: "Quita el último, y prueba en otro lugar.", won: "Nadie ve a nadie.", ways: (n: number): string => `Solo hay ${n} formas de lograrlo. Si te atascaste y quitaste uno, ya usaste el método.`,
    },
    contacts: {
      q: "¿Cómo busca el teléfono?", list: "Lee toda la lista", drawers: "Cajones, uno por letra", typed: "Escribiste", names: "Tus contactos", read: "Nombres que leyó", opened: "Cajones que abrió", start: "Busca a Carmen. Toca las letras una por una.", again: (n: number): string => `Leyó otra vez los ${n} nombres, para ver cuáles siguen sirviendo.`, inside: (x: string): string => `Dentro del cajón «${x}» solo está lo que empieza así. El resto ni lo miró.`, one: (x: string): string => `Solo queda ${x}.`, slow: (n: number): string => `Con ${n} nombres no importa. Con diez millones, lee diez millones por cada letra.`, fast: "Un cajón por letra. Con diez millones de nombres sería el mismo número.",
    },
    shelfful: {
      q: "¿Qué te ayuda?", ways: ["Solo el orden del estante", "Solo una lista", "Las dos cosas"], shelf: "El estante, del último que usaste al más viejo", now: "Cosas que miras, esta vez", sum: (n: number): string => `En total, por ${n} ${n === 1 ? "libro" : "libros"}`, take: (x: string): string => `Necesito ${x}`, out: (x: string): string => `Se va ${x}.`, start: (n: number): string => `Hay lugar para ${n} libros a mano. Cuando entra otro, se va el que llevas más tiempo sin usar.`,
      pile: "Es fácil ver cuál se va: el del final. Pero para encontrar un libro recorres el estante uno por uno.", known: "La lista dice dónde está el libro, y cuándo lo usaste. Miras una vez.", oldest: "Pero para saber cuál es el más viejo tuviste que leer toda la lista.", both: "La lista dice dónde está, y el orden dice cuál se va. Una sola mirada, siempre.",
    },
    fridays: {
      q: "¿Qué tienes para cenar?", have: (x: string[]): string => (x.length === 1 ? x[0] : `…y ${x.at(-1)!.toLowerCase()}`), tried: "¿Probaste alguna vez los otros planes?", no: "No, nunca", yes: "Sí, el mes pasado", drawn: (a: number, b: number): string => `Hubo cena ${a} de ${b} viernes. Cada número dice de qué plan salió`, dinner: "Viernes con cena", of: (a: number, b: number): string => `${a} de ${b}`, next: "Otro viernes", jump: "Todos los viernes",
      start: (x: string): string => `Todos los viernes vienen amigos a cenar. Tu plan: ${x.toLowerCase()}.`, usual: "Atiende la de siempre. Cena como siempre.", plan: (x: string): string => `La de siempre falla esta noche. La cena sale de aquí: ${x.toLowerCase()}.`, none: "Esta noche nadie cena.",
      end: (n: number): string => (n ? `${n} ${n === 1 ? "viernes" : "viernes"} sin cena.` : "Cena todos los viernes."), one: "Falla pocas veces, pero esas noches no tienes nada más.", untried: "El plan estaba, pero la primera vez que lo necesitaste no funcionó: ya no llegaban a tu zona. Es mejor enterarse un martes.", some: "Mejor. Algunas noches fallan las dos a la vez.", all: "No siempre la mejor pizza, pero nadie se quedó con hambre.",
    },
    helper: {
      q: "¿Con qué le das para pagar?", list: "Tu lista. Alguien escribió dos líneas en ella", paid: "pagado", refused: "rechazado", lost: "Dinero gastado en cosas que no son tuyas", start: "Alguien hace las compras por ti. En el camino, un desconocido escribe dos líneas más en tu lista.", first: "Ir a la primera tienda", next: "Siguiente línea", yours: "Es tuyo, y pasa.", fooled: "Eso no lo pediste. Lo leyó en la lista, y pudo pagarlo.", tooMuch: "Es más de lo que permite la tarjeta.", notHere: "La tienda mira tu papel: eso no está.",
      gone: (n: number): string => `Perdiste $${n.toLocaleString("en-US")}.`, safe: "No perdiste nada.", wallet: "Es una persona honesta. Pero ahora quien escribe en la lista decide sobre todo tu dinero.", limit: "El tope frena la compra grande, y deja pasar la chica.", only: "La lista puede decir lo que quiera. Lo que vale es lo que el papel le deja hacer, y eso lo revisa la tienda.",
    },
    mise: {
      q: "¿Qué dejas listo? Toca una o más.", ready: ["Platos enteros", "Salsas", "Verduras picadas"], orders: "Los pedidos, en el orden en que llegan", from: ["el plato estaba listo", "la salsa estaba lista", "las verduras estaban picadas", "desde el principio"], total: "Tiempo de cocina en total",
      none: "Todo desde el principio, cada vez. Deja algo listo.", plates: "Casi nada que hacer, pero solo si alguien pide exactamente el mismo plato otra vez.", sauce: "La salsa sirve para más de un plato. Ahorra menos cada vez, y sirve más veces.", chopped: "Sirve para todos los pedidos, pero todavía queda mucho por hacer.", two: "Cada pedido empieza desde lo más avanzado que haya.", saved: (n: number): string => `${n} minutos menos.`, all: "Primero buscas el plato, después la salsa, después las verduras. Solo haces lo que falta.",
    },
    newCook: {
      q: "¿Qué miras?", mean: "La nota promedio", each: "Plato por plato", old: "Quien se va", now: "Quien llega", dishes: "Los mismos platos, en manos nuevas", right: "bien", told: "Lo que pediste:", write: (x: string): string => `Pedir: ${x}`,
      better: "Quien llega saca mejor nota. ¿Cambias hoy? Antes, míralo plato por plato.", done: "Ahora el promedio está bien, y cada plato también.", bad: (n: number): string => (n === 1 ? "Un plato salió mal." : `${n} platos salieron mal.`), hidden: "El promedio lo escondía: los demás platos están tan buenos que lo compensan. Pide lo que te falta.", more: "Uno menos. Sigue.", spoilt: "Arreglaste uno, y otro que estaba bien se arruinó. Por eso los pruebas todos otra vez.", all: "Todos están bien.", end: "Hicieron falta tres notas y tres pruebas. Ahora puedes empezar con unas pocas mesas.",
    },
    wheel: {
      q: "¿Qué arreglas cada mes?", guess: "Lo que cree la cocina", notes: "Lo que tiene más quejas", causes: "Por qué la gente se va descontenta", diners: "Personas este mes", unhappy: "Se van descontentas", next: "Otro mes", start: "Vienen 100 personas, y 30 se van descontentas. Nadie les preguntó por qué.", startNotes: "Ahora anotas de qué se queja cada persona. El número dice cuántas de cada 100.", month: (n: number, x: string): string => `Mes ${n}: arreglas ${x}. Quien se va contento vuelve, y trae a otros.`,
      end: (n: number): string => `${n} personas al mes.`, late: (n: number): string => `Arreglaste todo, pero lo peor quedó para el final. Con notas serían ${n}.`, early: (n: number): string => `Las mismas cinco cosas, en mejor orden. Sin notas serían ${n}.`,
    },
    sketches: {
      q: "¿Qué tienes a mano?", photos: "Las fotos de verdad", rough: "Bocetos en blanco y negro", fetch: "Después, ¿cuántas fotos de verdad vas a buscar?", zero: "Ninguna", few: (n: number): string => `Las ${n} mejores`, yours: "La tuya", room: "Lugar que ocupan", read: "Fotos de verdad que miras", pick: (n: number): string => `La más parecida: la foto ${n}.`, exact: "Y es correcto. Pero necesitas lugar para todas las fotos.", wrong: (n: number): string => `No ocupan casi nada, pero se equivoca: era la foto ${n}. Vistas tan de lejos, varias se ven iguales.`, close: (n: number): string => `Todavía mal: la foto ${n} no está entre ellas.`, right: "Correcto, con el 3% del lugar. Los bocetos eligen unas pocas, y las fotos de verdad deciden.",
    },
    pocket: {
      right: "Respuestas correctas", of: (a: number, b: number): string => `${a} de ${b}`, cost: "Lo que cuestan las llamadas", pocket: "Calculadora", call: "Llamar", start: "Tienes una calculadora en el bolsillo. Y un número de teléfono: alguien que sabe mucho, y cobra $1 por pregunta.", tunnel: "Aquí no hay señal. Nadie contesta.", hard: "Eso la calculadora no lo hace. Te quedas sin respuesta.", secret: "Correcto, pero ahora alguien más lo sabe.", worth: "Vale el dólar: eso no se saca con una calculadora.", many: (n: number): string => `Correcto. Pero son ${n} preguntas: $${n}.`, needless: "Correcto, pero pagaste por algo que tenías en el bolsillo.", noLine: "Correcto, y sin señal.", quick: "Correcto, enseguida y gratis.",
      end: (a: number, b: number): string => `${a} de ${b} correctas.`, perfect: "Todas correctas, y solo pagaste cuando hacía falta.", again: "Intenta acertar todas y pagar lo menos posible.", both: "No era una cosa o la otra. Era saber qué pregunta es para quién.",
    },
    building: {
      q: "¿Dónde revisan de qué departamento eres? Toca uno o más.", visits: "Lo que pide la gente hoy", own: "es suyo, y se lo dan", leak: "no es suyo, y se lo dan", stopped: "no es suyo: no", leaks: "Cosas entregadas a otro departamento",
      start: "Nadie revisa nada. Quien pide lo suyo lo recibe. Los demás, también.", left: (n: number): string => `Todavía ${n === 1 ? "pasa 1" : `pasan ${n}`}, por un mostrador donde nadie mira. Con uno alcanza.`, safe: "Nadie recibe lo de otro departamento.", all: "Y nadie tuvo que portarse bien para eso: todos los mostradores revisan la misma tarjeta.",
    },
    house: {
      q: "Intenta entrar a tu propia casa. ¿Por dónde?", fixed: "Arreglaste lo que encontraste", in: "entraste", shut: "cerrado", tried: "Lugares que probaste", holes: "Entradas que encontraste", of: (a: number, b: number): string => `${a} de ${b}`, mend: "Arreglar lo que encontré", paint: "Pintar la casa",
      start: "Tú siempre entras por la puerta, con tu llave, y funciona. Ahora piensa como alguien que no tiene llave.", no: "Cerrado. Sigue: un ladrón tampoco se queda en el primero.", way: "Entraste sin llave. Anótalo.", ready: (n: number): string => (n ? `Probaste todo, y había ${n} entradas.` : "Todo está cerrado."), missed: (n: number): string => `Arreglado. Pero ${n === 1 ? "queda otra entrada" : `quedan ${n} entradas`} sin encontrar: no probaste todo.`, good: "Todo arreglado. Podrías parar aquí, ¿no?", again: "Terminaron de pintar. Solo vinieron a pintar. ¿Qué pruebas?",
      back: "¡Está abierto otra vez!", why: "Lo dejaron así para que se secara la pintura. Por eso la lista se prueba entera después de cada cambio, aunque sea chico.",
    },
    jars: {
      q: "¿Anotas de dónde viene cada frasco?", no: "No", yes: "Sí, en cada plato", call: (x: string): string => `Suena el teléfono: «Los frascos del lote ${x} están malos. No los sirvas».`, throw: "¿Qué platos tiras?", lot: (x: string): string => `lote ${x}`, open: "Abrir el restaurante", guess: "Hiciste ocho platos con frascos, y no sabes qué frasco fue en cada uno. Elige.", know: "Cada plato dice de qué lote es. Elige.",
      ill: "Platos que enferman a alguien", wasted: "Platos buenos a la basura", sick: (n: number): string => (n === 1 ? "Se sirvió 1 plato malo." : `Se sirvieron ${n} platos malos.`), why: "Sin notas solo puedes adivinar, o tirar todo.", nobody: "Nadie se enfermó.", dear: (n: number): string => `Pero tiraste ${n} ${n === 1 ? "plato bueno" : "platos buenos"}, por las dudas.`, exact: "Y solo tiraste los malos. Te tomó un minuto.",
    },
    thumbs: {
      q: "¿Quién da el premio?", you: "Tú", guests: "Los clientes, con propinas", rule: "Una regla escrita: «di la verdad, con amabilidad»", reward: "Dos respuestas. ¿Cuál premias?", start: "Alguien nuevo empieza a atender mesas y quiere aprender. Repite lo que recibe premio.", more: (n: number): string => (n === 1 ? "Anotado. Falta 1." : `Anotado. Faltan ${n}.`), truth: "Premios por decir la verdad", please: "Premios por agradar", of: (a: number, b: number): string => `${a} de ${b}`, fresh: "Y ahora algo nuevo:", waiter: "Responde:",
      good: "Premiaste más veces la verdad, y eso aprendió. De este caso nunca le hablaste.", bad: "Premiaste lo que sonaba bien. Aprendió a agradar, incluso donde hace daño.", tips: "La gente da más propina cuando le dicen lo que quiere oír. Nadie quiso enseñarle a mentir.", written: "La regla decide siempre de la misma manera. Se puede leer, discutir y cambiar en un minuto.",
    },
    entrance: {
      q: "¿A qué altura pones el sensor?", look: "¿Qué miras?", all: "Todos juntos", each: "Cada grupo", everybody: "La puerta se abre", cats: "Veces que se abre por un gato, al día", of: (a: number, b: number): string => `${a} de ${b}`,
      fine: (n: number): string => `Se abre para ${n} de cada 100 personas. Está bien, ¿no? Mira cada grupo.`, better: (n: number): string => `${n} de cada 100. Mucho mejor. Ahora mira cada grupo.`, top: "Se abre para todo el mundo. Y para todos los gatos también.", fails: (x: string[]): string => `Funciona mal para: ${x.join(" y ")}. El total no lo decía: son pocas personas.`, almost: "Cada grupo está cerca del mejor, y casi nunca se abre por nada. No es perfecto: eso hay que escribirlo.", every: "Se abre para todo el mundo, y el precio son los gatos. Si vale la pena lo decide una persona, no el sensor.",
    },
    uses: { tool: "Tu herramienta", use: "Para qué la usas", steps: "De menos a más", tiers: ["Nada especial", "Decir que es IA", "Demostrar que es segura", "Prohibido"], same: "Cambiaste la herramienta, y el escalón es el mismo. La ley mira para qué la usas." },
    inspector: {
      q: "¿Cómo llevas tus notas?", asks: "Lo que pregunta la inspección", nothing: "No lo puedes mostrar.", proof: "Cosas que puedes mostrar", minutes: "Lo que te cuesta cada día", of: (a: number, b: number): string => `${a} de ${b}`, first: "Que pase la inspección", next: "Siguiente pregunta", start: "Tu cocina está limpia, y tú lo sabes. Pero la inspección solo cuenta lo que puedes mostrar.", good: "Escrito, y con fecha. Siguiente.", bad: "Puede que sea verdad. Pero no está escrito en ninguna parte.", end: (a: number, b: number): string => `Puedes mostrar ${a} de ${b}.`,
      memory: "Hacer las cosas bien no alcanza: alguien de afuera tiene que poder verlo.", notebook: "Mucho mejor. Te toma tiempo todos los días, y un día con mucha gente te olvidas.", alone: "Las notas se escriben solas mientras trabajas. Nadie tiene que acordarse.",
    },
    crayon: {
      q: "¿Dónde le dejas pintar?", anywhere: "Donde quiera", open: "En el dormitorio, con la puerta abierta", closed: "En el dormitorio, con la puerta cerrada", before: "¿Sacas antes lo valioso del dormitorio?", no: "No", yes: "Sí", drawn: (a: number, b: number): string => `Un departamento visto desde arriba: ${a} de ${b} cuadros pintados`, outside: "Cuadros pintados fuera del dormitorio", lost: "Arruinado", none: "nada", go: "Darle el crayón", jump: "Una hora después",
      start: "Un niño pequeño, un crayón, y tu departamento visto desde arriba. No quiere hacer nada malo. Pinta lo que tiene delante.", going: "Lo está pasando muy bien.", all: "Llegó a todas partes. Decirle «ten cuidado» no ayuda.", leak: "Encontró la puerta. Con una salida alcanza.", inside: "El resto del departamento está bien. Pero habías dejado algo valioso adentro.", good: "Pintó todo lo que quiso, y no pasó nada.", why: "No tuviste que confiar en él. Elegiste el lugar, y lo que había dentro.",
    },
    spot: {
      q: "¿Guardas una marca de cada cartel?", no: "No", yes: "Sí, cuatro letras", monday: "Lunes. Cuatro ayudantes, cada uno con un cartel largo.", thursday: "Jueves. Uno de los cuatro carteles cambió. ¿Cuál?", this: "Este", pass: "Dejarlos entrar, y esperar al jueves", read: "En tu pantalla solo ves cómo empieza cada uno. Te parecen bien.", photo: "Las cuatro letras salen del cartel entero. Si cambia una sola coma, cambian.", which: "Empiezan igual que el lunes. Solo puedes adivinar.", look: "Compara las cuatro letras del lunes con las de hoy.", right: "Ese es.", wrong: (x: string): string => `Era ${x}.`, luck: "Fue suerte: el cambio está al final, donde nadie mira. Pero tu asistente sí lo lee, entero.", seal: "Las cuatro letras lo delataron sin leer nada. Hasta que alguien lo mire otra vez, no entra.",
    },
    trivia: {
      q: "Con el dinero para libros, consigues", team: (f: number, b: number): string => `${f} amigos, ${b} libros cada uno`, nights: "¿Cuántas noches van a jugar?", misses: "Fallos en 100 preguntas", books: "Libros", dinners: "Cenas (comen todos)",
      many: "Muchas cabezas, pero leyeron muy poco.", best: "El mejor equilibrio: es el que menos falla.", more: "Ahora piensa en las cenas: ¿cuántas noches van a jugar?", little: "Pocas cabezas, y muy leídas. Solo 2 fallos más.", dear: (n: number): string => `$${n.toLocaleString("en-US")} en total. Los libros costaron $360: lo que estás pagando son las cenas.`, few: "Si van a jugar mucho, gana el equipo chico que leyó mucho.", why: "Falla 2 más, y cuesta mucho menos cada noche.",
    },
    repairs: {
      q: "Cosas que llegan a la vez", who: "¿Quién recibe cada una?", same: "Los dos de siempre", share: "Se reparten", desks: "Las ocho mesas", idle: "esperando", load: (n: number): string => (n === 1 ? "1 cosa" : `${n} cosas`), time: "Hasta que todo está arreglado", rent: "Mesas por las que pagas alquiler", used: "El tiempo que están ocupadas", of: (a: number, b: number): string => `${a} de ${b}`,
      one: (n: number): string => `Una cosa, dos especialistas. Los otros ${n} esperan, y su mesa también la pagas.`, queue: (n: number): string => `Dos con cola, y ${n} esperando. Tienes ocho especialistas, y usas dos.`, better: "Todos tienen algo que hacer.", great: "Dieciséis cosas, y nadie espera.", why: "Cada una pasó solo por dos especialistas. Así trabaja un taller grande al precio de uno chico, si hay trabajo suficiente.",
    },
    salt: {
      q: "¿Cuánto puede cambiar la receta?", free: "Todo lo que quiera", near: "Nunca lejos de la original", pinches: (n: number): string => `${n} ${n === 1 ? "pizca" : "pizcas"} de sal de más`, critic: "La nota de la crítica", diners: "La nota de los clientes", cook: "Cocinar para gustarle más a la crítica",
      start: "Quien hace la crítica vio qué les gusta a los clientes. Notó que con un poco más de sal es mejor. En la cocina solo ven la nota de la crítica.", better: "Sube para los dos.", peak: "A los clientes nunca les gustó tanto.", worse: "La crítica está más contenta. Los clientes, no.", stop: "En la cocina quieren seguir, pero la receta no los deja.", ruined: "Un 10 de la crítica, y nadie se lo come.", fooled: "No aprendieron a cocinar mejor. Aprendieron qué engaña a la crítica.", good: "Pararon donde estaba bueno.", why: "La crítica pone menos nota, y los clientes más. Los que importan son los clientes.",
    },
    drafts: {
      q: "¿Qué pares le muestras?", yes: "Esta sí:", no: "Esta no:", show: "Mostrar este par", shown: "Mostrado", next: "La próxima carta:", warm: "Amable", long: "Larga", a: "mucho", little: "poco", start: "Quien escribe es de pocas palabras, y frías. Muestra pares, y mira qué aprende.",
      good: "Amable y corta. Eso querías.", why: "En tus pares, la buena era más amable, y no más larga.", wordy: "Amable… y eterna. Nunca dijiste «más larga». Pero las que te gustaban también eran más largas.", cold: "Más larga, y sigue fría.", brief: "Corta, pero todavía fría. Faltan ejemplos.",
    },
    attempts: {
      q: "¿Qué ejercicio practica? Cada uno, ocho veces.", done: "Ya puede con todos.", skill: "Lo que aprendió", rounds: "Veces que practicó", of: (a: number, b: number): string => `${a} de ${b}`, came: (n: number): string => `salieron bien ${n} de 8`, start: "Nadie le explica nada. Solo hay una hoja con las respuestas: bien o mal.",
      learned: "Unos salieron y otros no. Mira qué tenían los buenos, y hace más de eso.", easy: "Los ocho bien. No hay nada que comparar: no aprende nada.", hard: "Los ocho mal. No hay nada que comparar: no aprende nada.", end: (n: number): string => `Listo en ${n} rondas.`, why: "Lo que sirve va cambiando: lo que antes era imposible empieza a salir a veces.",
    },
    album: {
      q: "¿Qué quitas antes de empezar?", copy: "Las repetidas", near: "Las casi iguales", bad: "Las borrosas o equivocadas", exam: "Las del examen del viernes", cards: (n: number): string => `${n} tarjetas en la caja`, time: "Tiempo para verlas todas", mark: "Nota en el examen del viernes", knows: "Lo que de verdad sabe",
      start: "La caja está como llegó. Mira las dos notas: no son iguales.", lies: "La nota es más alta que lo que sabe. Algunas preguntas ya las había visto, con la respuesta.", harm: "Las dos notas coinciden. Pero una tarjeta equivocada enseña mal.", twice: "Ya no hay nada equivocado. Pero quedan repetidas, y toman tiempo.", done: "5 tarjetas, 10 minutos, y sabe más que con 12.", why: "No buscaste más tarjetas. Quitaste las que estorbaban.",
    },
    piano: {
      q: "¿Qué practicas cada día?", only: "Solo la canción nueva", keep: "Un día de cada cinco, las viejas", pace: "¿Con cuánta fuerza?", hard: "A fondo", gentle: "Con calma", look: "¿Qué escuchas?", new: "Solo la nueva", all: "Todo", fresh: "La canción nueva", old: "Las que ya sabías",
      start: "Sabes diez canciones muy bien. En diez días tienes que tocar una nueva.", day: (n: number, all: number): string => `Día ${n} de ${all}.`, next: "Otro día", jump: "Los diez días", great: "¡Suena muy bien! Ahora escucha todo.", lost: (x: number): string => `Las viejas bajaron de 9 a ${x.toFixed(1)}.`, why: "Nadie te dijo que las olvidaras. Solo dejaste de tocarlas.", less: "Menos que practicando a fondo, pero bajaron.", both: "La nueva suena bien, y las viejas siguen ahí.", price: "La nueva podría sonar un poco mejor. Es un buen cambio.", slow: "La nueva tarda más en salir. Depende de cuánto apuro tengas.",
    },
    abroad: {
      q: "¿Qué haces antes de empezar?", tasks: "Lo que necesitas allá", can: "puedes", cannot: "no puedes", done: "Cosas que puedes hacer", time: "Lo que toma", of: (a: number, b: number): string => `${a} de ${b}`, weeks: (n: number): string => (n === 1 ? "1 semana" : `${n} semanas`),
      start: "Te vas a trabajar a otro país. Prueba cada cosa, y después dos juntas.", some: "Ayuda en algunas cosas. Prueba a sumar otra.", cheap: "4 de 5, en 2 semanas.", why: "Para casi todo el mundo, con eso alcanza. El chiste puede esperar.", year: "Hablas como la gente de allá. Pero no sabes qué abre hoy, ni dónde lo leíste.", every: "Puedes con todo.", move: "Y si el año que viene te mandan a otro país, ese año empieza de nuevo.",
    },
    flashcards: {
      q: "«Este estante sí, ese no.» ¿Cuál pones como «no»?", asks: "Lo que piden los clientes", right: "Enviados al estante correcto", of: (a: number, b: number): string => `${a} de ${b}`, wrong: (a: string, b: string): string => `los manda a ${a}; era ${b}`,
      start: "Alguien empieza hoy en una tienda que vende de todo. Adivina por cómo suenan las palabras.", same: "Lo mismo que antes. Nadie habría ido a ese estante: la tarjeta no enseña nada.", good: "El estante con el que es fácil confundirse.", why: "Esa es la duda de verdad, y es la que una tarjeta tiene que aclarar.", worse: "Peor que sin tarjetas. En algunas, el estante del «no» también servía, y ahora lo evita.",
    },
    tables: {
      q: "¿Cuántas mesas?", how: "¿Qué hay en cada mesa?", copy: "Una copia del rompecabezas entero", share: "Una parte del rompecabezas", drawn: (n: number, x: number): string => `${n} ${n === 1 ? "mesa" : "mesas"}, ${x} piezas en cada una`, each: "Piezas en cada mesa", of: (a: number, b: number): string => `${a}, y caben ${b}`,
      one: (a: number, b: number): string => `El rompecabezas tiene ${a} piezas, y en la mesa caben ${b}. Se caen.`, copies: "Más mesas, más gente… y en cada una se siguen cayendo las mismas piezas.", tight: (n: number): string => `Cabe, con lugar para ${n}. Pero también hay que poner las manos en algún lado.`, good: (n: number): string => `Cabe, con lugar para ${n}.`, why: "El precio: ahora hay que pedirles piezas a las otras mesas todo el tiempo.",
    },
    coats: {
      q: "¿De dónde sale el número de cada abrigo?", luck: "Cada persona inventa uno", one: "Un solo cuaderno para las dos", books: "Un bloque de 100 boletos cada una", rail: (n: number): string => `${n} abrigos colgados`, wait: "Tiempo por abrigo", secs: (n: number): string => `${n} s`, twins: "Abrigos con el mismo número", next: "Otro abrigo", all: "Los diez",
      start: "Dos personas reciben abrigos. Cada abrigo necesita un número corto, y no puede haber dos iguales.", clash: (n: number): string => `Dos abrigos con el número ${n}.`, party: "Hay 50 números para elegir, y pasó con nueve abrigos.", lucky: "Por ahora, ninguno repetido. Sigue.", queue: "Nunca se repite. Pero cada abrigo obliga a caminar hasta el cuaderno y esperar a la otra persona.", blocks: "Una da 1, 2, 3… y la otra 101, 102, 103…", good: "Ninguno repetido, y nadie espera.", why: "Solo van al cuaderno una vez cada 100 abrigos: a anotar quién se llevó qué bloque.",
    },
    postcards: {
      q: "¿Cómo te llegan las noticias?", push: "Una copia en cada buzón", pull: "En la cartelera de cada persona", mix: "Amistades al buzón, la estrella en cartelera", who: "¿Quién tiene noticias hoy?", friend: (n: number): string => `Ana, con ${n} amistades`, star: (n: string): string => `Una cantante, con ${n} fans`, copies: "Copias que hay que repartir", stops: "Lugares a los que vas para leer todo",
      easy: "Cinco copias, y lees todo en tu casa. Más fácil, imposible.", heavy: "20,000 copias por una sola noticia.", late: "Al último fan le llega horas después. Y mañana hay más.", walk: (n: number): string => `Una sola copia. Pero recorres ${n} carteleras.`, often: "Y lo vuelves a hacer cada vez que quieres ver si hay algo nuevo.", small: "Cinco copias, como antes. Ahora mira qué pasa con la cantante.", good: "Una copia en una cartelera, y haces 2 paradas.", why: "Lo barato se reparte, y lo enorme se va a buscar.",
    },
    replies: {
      q: "¿Cómo se ordenan los mensajes?", clock: "Por el reloj de cada teléfono", arrival: "Como van llegando", number: "Por un número", phone: "¿Qué teléfono miras?", seen: (x: string): string => `Lo que se ve en el teléfono de ${x}`, alike: "Los tres teléfonos dicen lo mismo", yes: "sí", no: "no", wrong: (x: string): string => `El sí parece ser para «${x}»`, late: (x: string): string => `«${x}» llega al final, como si fuera por la pizza.`, slow: "El teléfono de Mia atrasa cuatro minutos, así que lo que dice se mete antes de tiempo.", each: "Cada mensaje tarda lo suyo en llegar. Mira los otros teléfonos: cada uno cuenta una historia distinta.", fine: "En este teléfono se entiende. Mira los otros.",
      good: "La misma conversación en los tres.", why: "Todo pasa por un solo lugar, que escribe 1, 2, 3, 4. Los relojes ya no importan.",
    },
    doorbell: {
      q: "¿Qué reglas pones?", first: "Lo urgente va primero", once: "Nunca dos veces lo mismo", quiet: "De noche, nada de anuncios", tonight: "Lo que suena esta noche", dropped: "Era el mismo: no sale", morning: "Un anuncio: sale en la mañana", count: "Veces que suena esta noche", code: "El código para entrar", place: (n: number): string => `número ${n}`,
      start: (n: number): string => `Suena ocho veces, y el código que esperas es el número ${n}. Pon algunas reglas.`, waits: "Mejor. Pero el código todavía tiene algo delante.", twice: "El código va primero. Pero suena dos veces con el mismo.", sales: "Suena menos. Pero sigue habiendo anuncios a las once de la noche.", good: "Suena tres veces, y el código va primero.", why: "Nadie se quedó sin nada importante: los anuncios esperan a la mañana.",
    },
    begins: {
      q: "¿Cómo sabes qué ofrecer?", count: "Contando los pedidos de hoy cada vez", card: "Con una ficha lista para cada comienzo", they: "Te dijeron:", say: (x: string): string => `«${x}…»`, offer: "¿Querías decir…?", tickets: "Pedidos que revisas", cards: "Fichas que miras", letter: "Otra letra",
      start: "Alguien pide en una cafetería, muy despacio. Termina la frase con lo que más se pide.", worst: (n: string): string => `Con una sola letra revisas ${n} pedidos. Y todo el mundo empieza por una letra.`, less: "Menos pedidos. Cuanto más te dicen, más fácil es. Pero entonces ya no te necesitan.", good: "Miras una sola ficha, digan lo que digan.", why: "Anoche contaste los pedidos y anotaste los tres más pedidos de cada comienzo.",
    },
    film: {
      sizes: ["Chica", "Mediana", "Buena"], q: (n: number): string => `¿Cómo quieres la parte ${n}?`, pieces: (n: number, all: number): string => `${n} de ${all} partes`, under: "Debajo de cada una, la señal que hubo.", stored: "Película guardada", stopped: "Tiempo en pausa", look: "Qué tan bien se ve", secs: (n: number): string => `${n} s`, auto: "Que lo haga la app",
      start: "Vas en un tren. La película llega en partes de 6 segundos, y tú eliges qué tan bien se ve cada una. No sabes qué señal viene.", fine: "Llegó a tiempo. Cuanto mejor se ve, más tarda en llegar.", tunnel: "Un túnel: casi no hay señal. Una parte chica sí alcanza a pasar.", wait: "La película se detuvo: la parte no había llegado.", froze: (n: number, sec: number): string => `Se detuvo ${n === 1 ? "una vez" : `${n} veces`}: ${sec} segundos mirando una imagen quieta.`, over: "Pediste más de lo que la señal podía traer. Prueba otra vez, o mira cómo lo hace la app.", blurry: "No se detuvo nunca, pero se vio borrosa todo el viaje. En las estaciones sobraba señal.", well: "¡No se detuvo, y se vio bien!", how: "Bajaste cuando bajó la señal. Mira cómo lo hace la app.", good: "Ni una pausa, y casi siempre se ve bien.", why: "Para cada parte mira dos cosas: la última señal que tuvo, y cuánta película hay guardada.",
    },
    taxis: {
      q: "¿Qué taxi mandas?", line: "En línea recta", road: "Por la calle", blocks: (n: number): string => (n === 1 ? "1 cuadra" : `${n} cuadras`), mins: (n: number): string => `${n} min`, drawn: "Mapa de la ciudad: un río de arriba abajo, con un solo puente al fondo, una persona y tres taxis", start: "Alguien pide un taxi. Hay un río, y un solo puente. Elige uno y mira el camino.",
      river: (x: string): string => `${x} está justo enfrente… del otro lado del río.`, round: (n: number): string => `Tiene que bajar hasta el puente y volver a subir: ${n} minutos.`, other: (x: string, n: number): string => `${x} llega en ${n} minutos. Pero hay alguien más cerca por la calle.`, good: (x: string, n: number): string => `${x} llega en ${n} minutos.`, why: "En línea recta había alguien más cerca. Pero nadie viaja en línea recta: se viaja por las calles.",
    },
    tourists: {
      q: "¿Para qué escribes una lista?", ways: ["Para cada punto exacto", "Para cada cuadra", "Para toda la ciudad"], drawn: (n: number, w: number): string => `Mapa: preguntaron ${n} personas, y escribiste ${w} listas`, fresh: "Escribiste una lista", reused: "Ya había una", wrote: "Listas que escribiste", look: "Cafeterías que hay que mirar en cada lista", of: (a: number, b: number): string => `${a} para ${b} personas`, next: "Pregunta alguien más", all: "Las ocho",
      start: "Trabajas en la oficina de turismo. Ocho personas te van a preguntar qué cafeterías tienen cerca.", new: "Para ahí no hay lista: escribes una.", ready: "Ya tenías una. ¡Aquí está!", none: "Ocho personas, ocho listas.", steps: "Dos personas a un par de pasos no comparten nada. Nunca usas una dos veces.", good: (n: number, w: number): string => `${n} personas, y ${w} listas.`, why: "Quienes están en la misma cuadra reciben la misma, y cada quien busca en ella la más cercana.", long: (n: string): string => `Una sola lista… con ${n} cafeterías. Cada persona tiene que mirarla entera.`,
    },
    sheet: {
      q: "Cuando los dos cambios se encuentran…", last: "Gana quien guarda al final", asis: "Cada uno se aplica como viene", shift: "El segundo se ajusta", ana: "En el teléfono de Ana:", leo: "En el teléfono de Leo:", write: "Escriben a la vez", send: "Enviar los cambios", start: "Dos personas tienen abierta la misma frase.",
      both: (more: string, at: number, gone: string): string => `Ana agregó «${more}» en la letra ${at}. Leo borró «${gone}» al principio. Ninguno vio todavía el cambio del otro.`, lost: (x: string): string => `«${x}» desapareció.`, over: "Leo guardó la frase completa encima. Nadie le avisó a Ana.", broken: "En el teléfono de Leo cayó en medio de una palabra.", moved: (at: number, n: number): string => `Ana dijo «en la letra ${at}». Pero en el teléfono de Leo todo se había corrido ${n} letras. Ahora leen cosas distintas.`, good: "Los dos cambios, y los dos leen lo mismo.", why: (at: number, n: number, to: number): string => `Leo había borrado ${n} letras antes de ese punto. Entonces ${at} − ${n} = ${to}: ahí es donde va.`,
    },
    scoops: {
      q: "¿Cómo saben los puestos cuántos van?", alone: "Cada puesto lleva su cuenta", look: "Una pizarra para todos: mirar, dar y anotar", step: "Una persona en la pizarra dice sí o no, y lo anota", rail: (n: number): string => `${n} helados entregados`, given: "Helados entregados", of: (a: number, b: number): string => `${a}, y el límite es ${b}`, run: "Corren los cuatro a la vez", all: "Hasta que no haya más",
      start: (n: number): string => `${n} helados gratis por familia. Esta tiene cuatro hijos, y cada uno corre a un puesto distinto.`, going: "Por ahora va bien. Mándalos otra vez.", over: (n: number): string => `${n} helados.`, apart: (n: number): string => `Cada puesto da hasta ${n}, y ninguno sabe de los otros.`, same: "Miraron la pizarra al mismo tiempo, y todavía decía que quedaban.", good: (n: number): string => `${n}, ni uno más.`, why: "Mirar y anotar es un solo paso, y lo hace una sola persona. Nadie se puede colar en el medio.",
    },
    doorsteps: {
      q: "¿Quién va a cada puerta?", order: "En el orden en que aparecen", line: "Una fila para cada puerta", back: "Vuelve a aparecer la misma receta", no: "Copiarla otra vez", yes: "Recordarla y saltarla", rail: "Qué receta se copia en cada minuto", min: (n: number): string => `minuto ${n}`, crowd: "Personas en una puerta a la vez", again: "Recetas copiadas dos veces",
      angry: (n: number): string => `${n} personas a la vez en la puerta de Ana.`, first: "Te la va a cerrar, y se acaban las recetas. Además, algunas ya las tenías.", still: "Ya no repites ninguna. Pero la puerta te la va a cerrar de todos modos.", copied: (n: number): string => `Nunca dos en una puerta. Pero ${n} ya las tenías.`, good: (n: number): string => `Todas las recetas en ${n} minutos, y sin molestar a nadie.`, why: "A ratos alguien espera sin hacer nada. Es el precio de la cortesía: Ana tiene una sola cocina.",
    },
    keepers: {
      write: "Al cambiarla, ¿cuántos tienen que decir «anotado»?", read: "Al leerla, ¿a cuántos les preguntas?", where: (x: string): string => `¿Dónde está ${x}?`, home: "En casa", away: "Salió", asked: "aquí preguntaste", cantWrite: "No la puedes cambiar.", cantRead: "No la puedes leer.", needs: (n: number, x: string): string => `Necesitas ${n}, y ${x} salió.`, old: (x: string): string => `Lees «${x}».`, missed: "De quienes preguntaste, nadie tenía la nota nueva. Nadie mintió: todavía no se había enterado.",
      luck: "Esta vez tuviste suerte.", back: (x: string): string => `Cuando ${x} vuelva, quizás preguntes ahí, y ${x} tiene la vieja.`, fresh: (x: string): string => `Lees «${x}».`, risky: (x: string): string => `Pero si alguien sale, hay algo que no puedes hacer. Pruébalo con ${x}.`, good: "Funciona siempre, aunque alguien haya salido.", why: "Dos la anotaron y a dos les preguntas. Son solo tres, así que al menos una persona está en los dos grupos.",
    },
    menu: {
      q: "¿Quién vino hoy?", all: "Los diez", missing: "Falta uno", spare: "Falta uno, pero hay un reemplazo", ask: "¿Por qué pregunta la gente?", mixed: "Un poco por todo", soup: "Casi todos, por la sopa", rail: "Preguntas para cada mesero, de cada 100", kitchen: "Preguntas que llegan a la cocina, de cada 100", busiest: "Preguntas para el mesero más ocupado",
      start: (n: number, most: number): string => `Cada mesero sabe de memoria una décima parte del menú. De 100 preguntas, solo ${n} van a la cocina, que aguanta ${most}.`, burst: (n: number, x: number): string => `${n} preguntas: casi ${x} veces más.`, over: (n: number): string => `Esa décima parte ya no la sabe nadie, y va todo a la cocina. Aguantaba ${n}.`, good: "La cocina ni se enteró.", why: "El reemplazo se había aprendido la misma décima parte. Cuesta una persona más por cada mesero.", queue: (n: number): string => `${n} preguntas para un solo mesero.`, idle: "Los demás casi no tienen nada que hacer. Contratar más no ayuda: la sopa sigue siendo de uno.",
    },
    till: {
      start: (p: number): string => `Ana quiere un pastel, de $${p}. Tú estás en la caja. Van a pasar tres cosas.`, charged: "Cobrado a Ana", cakes: "Pasteles enviados", close: "La tienda cierra. ¿Cómo salió?",
      events: [
        { what: "Ana toca Pagar. Parece que no pasa nada, y toca otra vez.", good: "Es el mismo pedido: 8812", bad: "Son dos pedidos", fine: "Un solo pedido, toque las veces que toque.", oops: "Dos pedidos: va a pagar dos veces." },
        { what: "Le pides al banco que cobre el pedido 8812, y se corta la línea.", good: "Preguntar al banco: «¿qué pasó con el 8812?»", bad: "Decirle a Ana: «falló, paga otra vez»", fine: "El banco dice que sí se cobró. Solo se había perdido la respuesta.", oops: "Sí se había cobrado. Y ahora pagó otra vez." },
        { what: "El banco te avisa: «el 8812 está pagado». Un minuto después, te avisa otra vez.", good: "Ese ya lo tengo anotado", bad: "Enviar otro pastel", fine: "Dos avisos, y un solo pastel.", oops: "Dos avisos, y dos pasteles." },
      ],
      why: "Un pago y un pastel. El número 8812 hizo todo el trabajo: siempre se notó que era el mismo.", lost: (n: number, c: number): string => `Ana quería un pastel. Pagó ${n === 1 ? "una vez" : `${n} veces`} y recibió ${c}.`,
    },
    courier: {
      q: "¿Qué haces primero?", give: "Dárselo a Luis", take: "Quitárselo a Ana", note: "Quitárselo a Ana, y anotar que va en camino", light: "Y a la mitad…", fine: "No pasa nada", out: "Se corta la luz", way: "En camino", total: "En total", on: "Vuelve la luz",
      ok: "El dinero se movió, y el total no cambió. Ahora mira qué pasa si se corta la luz a la mitad.", more: (n: number): string => `$${n} salidos de la nada.`, both: "Luis ya los tiene, y Ana también.", less: (n: number): string => `Faltan $${n}.`, neither: "Ana ya no los tiene, y Luis tampoco.", stillMore: "Sigue habiendo de más.", stillLess: "Siguen faltando.", nobody: "Nadie anotó que algo quedó a medias, así que nadie lo va a terminar.",
      waits: (n: number): string => `Nadie tiene los $${n}. Pero la nota dice dónde están, y el total está bien.`, good: "Luis ya los tiene.", why: "Al volver lees la nota, y terminas lo que faltaba. En ningún momento se creó ni se perdió dinero.",
    },
    jackets: {
      q: "Dejas tu chaqueta en una butaca y vas a pagar. ¿Cuánto vale?", none: "Nada: es de quien pague primero", ever: "Es tuya mientras siga ahí", timed: "Es tuya por 10 minutos", rail: "Butacas del cine", seat: (n: number): string => `Butaca ${n}`, sold: "Butacas vendidas", of: (a: number, b: number): string => `${a} de ${b}`, next: "¿Qué pasa después?", at: (m: number): string => `Minuto ${m}.`,
      start: "Quedan tres butacas. Las quieren cuatro personas, y no todas van a terminar pagando.", sit: (x: string, n: number): string => `${x} elige la butaca ${n} y va a pagar.`, move: (x: string, n: number): string => `La que quería ${x} está ocupada, así que va a la ${n}.`, pay: (x: string, n: number): string => `${x} paga la butaca ${n}.`, clash: (x: string, n: number): string => `${x} llega a la caja, y la butaca ${n} se acaba de vender.`,
      full: (x: string): string => `Para ${x} ya no queda nada.`, fight: "Maya eligió primero, e hizo la fila para nada.", empty: "Hay una butaca vacía con una chaqueta encima, y nadie va a volver por ella.", good: "Tres butacas, y las tres vendidas.", why: "Maya tuvo tiempo de pagar. Leo no volvió, y su butaca fue para otra persona.",
    },
    supper: {
      q: "El perro cena a las ocho. ¿Cuál es la regla?", none: "Quien se acuerde", name: "Quien lo va a hacer anota su nombre", clock: "Nombre y hora: a la media hora, otra persona", bowl: "Lo mismo, y mirar antes el plato", leo: "¿Qué le pasa a Leo?", well: "Lo hace y lo marca", before: "Se duerme antes de hacerlo", after: "Lo hace, y se duerme antes de marcarlo", suppers: "Cenas de esta noche",
      one: "Una cena.", two: "Dos cenas.", zero: "Ninguna cena.", both: "Ana y Leo se acordaron al mismo tiempo.", luck: "Se acordó Ana. Leo dormía, y eso te salvó.", taken: "En la lista está el nombre de Leo, así que nadie más se mete. Y Leo duerme.", doubt: "Pero la lista dice toda la noche «lo hace Leo». ¿Lo hizo? Nadie sabe.", easy: "En un buen día, funciona.", mia: "A las ocho y media no hay marca, y lo hace Mia.", late: "A las ocho y media no hay marca. Mia cree que no se hizo, y lo hace otra vez.", why: "Le pase lo que le pase a Leo. Si alguien va por segunda vez, ve el plato lleno y no hace nada.",
    },
    scissors: {
      q: "¿Dónde cortas?", fixed: (n: number): string => `Cada ${n} letras`, comma: "Después de cada coma", change: "¿Qué cambias?", end: (x: string): string => `Agregar «${x}» al final`, middle: (a: string, b: string): string => `Cambiar «${a}» por «${b}»`, start: (x: string): string => `Agregar «${x}» al principio`, rail: "La lista nueva, en pedazos", send: "Pedazos que hay que enviar", of: (a: number, b: number): string => `${a} de ${b}`,
      few: "Se envía solo lo que cambió. Lo demás, el otro lado ya lo tenía.", shift: "Casi todo, por una sola palabra.", slid: (n: number): string => `Corrió todas las letras ${n} lugares, y ahora cada pedazo empieza en otra parte.`, good: "Solo el pedazo nuevo.", why: "Los cortes siguen lo que dice, no cuántas letras van. Las comas se corrieron, y los pedazos son los mismos.",
    },
    clerks: {
      q: "¿En qué fila va cada carta?", turns: "Una en cada una, por turnos", names: "Siempre la misma fila para cada persona", how: "¿Cuánta gente atiende?", clerks: ["Rosa, que es lenta", "Leo", "Sara", "Tom"], line: (n: number, who: string): string => `Fila ${n} · ${who}`, time: "Tiempo para entregar todas", min: (n: number): string => `${n} minutos`, idle: "Gente sin nada que hacer",
      wrong: (who: string[]): string => `${who.length > 2 ? `${who.slice(0, -1).join(", ")} y ${who.at(-1)}` : who.join(" y ")} ${who.length > 1 ? "recibieron" : "recibió"} la carta 2 antes que la 1, o a la vez.`, party: "La 1 decía «la fiesta es a las ocho», y la 2, «no hay fiesta». Al revés, vas a una fiesta que no existe.", spare: (n: number): string => `${n} personas no tienen nada que hacer.`, one: "En cada fila puede atender una sola persona, o se pierde el orden otra vez. Con cuatro filas, más de cuatro no sirven.",
      good: (n: number): string => `Todas en orden, y en ${n} minutos.`, why: "Las cartas de cada persona están en una sola fila, y cada fila la atiende alguien solo. Nadie más se puede adelantar.", slow: (n: number): string => `Todas en orden, pero en ${n} minutos.`, more: "Cada persona atiende dos filas. Prueba con más gente.",
    },
    fridge: {
      q: "¿Qué anotas cada minuto?", all: "La hora y los grados, siempre", skip: "Solo cuando cambia", dot: "Un punto si es igual, y si no, cuánto cambió", today: "¿Cómo está el termómetro?", fine: "Funciona", broken: (at: string): string => `Se rompe a las ${at}`, rail: "Lo que se anota en cada minuto", blank: "nada escrito", letters: "Letras y números escritos",
      lots: (n: number): string => `${n}, para doce minutos. Y casi todos dicen lo mismo: «sigue en 5°».`, stops: "Se nota cuándo se rompió. Pero escribes muchísimo. Prueba a gastar menos.", few: (n: number): string => `Solo ${n}.`, trap: "Pero mira los cuadros vacíos. Ahora rompe el termómetro.", doubt: "¿Se rompió? No lo puedes saber.", same: "Un cuadro vacío puede ser «igual que antes» o «estoy roto». Quizás las vacunas se están echando a perder ahora mismo.",
      dots: "Dice exactamente lo mismo que anotar todo. Ahora rompe el termómetro.", good: "Se nota enseguida.", why: "Cada minuto tendría que haber un punto. Si no está, algo pasa: el silencio también es una alarma.",
    },
    flyers: {
      q: "Alguien entrega un volante", stroke: "Sumas uno", number: "Miras su número: si ya lo tienes, no", faint: "Te desmayas, y repasas el minuto de las 8:01", add: "Lo sumas a lo que había", replace: "Borras el número de ese minuto y lo escribes de nuevo", rail: "Volantes contados en cada minuto", pay: "Lo que pagarías", box: "Lo que dice la caja", count: "Contar toda la caja a la noche",
      much: (n: number, real: number): string => `$${n}, y vinieron solo ${real} personas.`, twice: "El minuto de las 8:01 se sumó dos veces.", same: (n: number): string => `Hubo ${n} volantes que llegaron dos veces, y contaron doble.`, both: "Algunos volantes llegaron dos veces, y encima sumaste otra vez el minuto de las 8:01.", less: (n: number): string => `$${n}. Ya no pagas de más.`, late: "Pero falta uno: lo dejaron en la puerta de atrás, y ya habías cerrado ese minuto. Cuenta la caja.",
      good: (n: number): string => `$${n}: justo lo que es.`, why: "La cuenta rápida es para mirar durante el día. La de la noche, con todo adentro, es la que se paga.", calm: (n: number): string => `A la noche, en la caja, hay ${n} números distintos.`,
    },
    ballots: {
      q: "¿Qué cuenta cada clase?", own: "Sus propios votos", some: "Todos los votos de algunos sabores", send: "¿Cuántos nombres te manda?", first: (n: number): string => n === 1 ? "Solo el primero" : `Los primeros ${n}`, room: (n: number): string => `Clase ${n}`, wins: (x: string): string => `Gana ${x.toLowerCase()}, con`,
      wrong: (x: string, n: number): string => `No es cierto: ${x.toLowerCase()} tuvo ${n}.`, third: "Quedó tercero en las tres clases, así que nadie te mandó su nombre.", found: "Esta vez acertaste.", luck: "Pero ¿quién te dijo que con tres nombres alcanzaba? Con otros votos, el favorito podría quedar cuarto en todas.",
      good: (x: string, n: number): string => `${x}, con ${n}.`, why: "Todos los votos de un sabor se cuentan en un solo lugar, así que no se pierde ninguna parte. Con mandar el primero alcanza.",
    },
    lineup: {
      q: "¿Cómo sabe cada persona en qué lugar va?", count: "Contando cuántas hay adelante", shirt: "Con el número en la camiseta", signs: "Con un cartel cada cuatro personas", you: "¿Quién eres?", rail: "La fila, de más a menos puntos", looks: "Cosas que miras para saber tu lugar", writes: (n: number): string => `Cosas por reescribir si alguien pasa a ${n}`,
      many: (n: number): string => `Tienes que contar ${n} personas.`, million: "Y con 50 millones de jugadores, si estás en el medio, 25 millones. Cada vez que miras.", quick: (n: number): string => `Solo ${n}.`, front: (x: string): string => `Adelante es fácil. Ahora sé ${x}.`, sew: (n: number): string => `Una mirada. Pero ${n} camisetas por coser.`, always: "Cada persona a la que pasaron tiene un número nuevo. Y en un juego siempre hay alguien pasando a alguien.",
      good: (a: number, b: number): string => `${a} miradas, y ${b} carteles por cambiar.`, why: "Saltas de cartel en cartel, y caminas solo el último tramo. Con 50 millones de jugadores, y carteles sobre los carteles, son unos 26 pasos.",
    },
    keylist: {
      q: "La lista del asistente con quién puede abrir cada carpeta se copia…", every: (n: number): string => n >= 1440 ? "Una vez por noche" : n >= 60 ? "Cada hora" : "Cada minuto", before: "Antes de leerte una hoja…", trust: "Confía en su lista", ring: "Llama al archivo para confirmar", time: (n: number): string => n >= 60 ? `${Math.floor(n / 60)} h ${n % 60} min` : `${n} min`,
      lost: (who: string): string => `${who} todavía puede leer lo privado por`, given: (who: string): string => `${who} todavía no lo encuentra por`, leak: (who: string, time: string): string => `Por ${time}, ${who} puede leer cuánto gana todo el mundo.`, ask: "No hacen falta trucos: alcanza con preguntarle al asistente.", still: "Es mejor que una noche entera. Es una fuga de todos modos.",
      shut: (who: string): string => `${who} ya no puede leer nada.`, other: (who: string, time: string): string => `Pero ${who} espera ${time}: lo que no está en la lista, el asistente ni lo busca.`, near: "Casi.", last: "Queda un minuto en que la lista está mal. Cierra también ese.", good: "Eso es: la lista cada minuto, y una llamada justo antes de leer.", why: "La lista es para buscar rápido. La llamada, para no equivocarse con la última persona que cambió.",
    },
    refunds: {
      q: "¿Quién decide?", heart: "El asistente, que es muy amable", sign: "El asistente, con un cartel en la pared", till: "La caja", limit: "Sin preguntarle a nadie, hasta…", paid: "Recibe el dinero", no: "Recibe un no", boss: "Espera a una persona", lost: "Dinero dado a quien no le tocaba",
      all: (n: number): string => `$${n} regalados.`, kind: "Todo el mundo cuenta una buena historia, y el asistente quiere ayudar. No distingue cuáles son ciertas.", talked: (n: number): string => `$${n} regalados, con cartel y todo.`, sad: "El primo convenció al asistente de no hacerle caso. Y quien sí lo respetó recibió un no.", high: "El primo convenció al asistente de no hacerle caso. Y nadie miró de quién era el pedido.",
      good: "No se perdió nada, y nadie quedó sin respuesta.", why: "La caja mira de quién es el ticket, y a ella nadie la convence. Lo grande espera a una persona.", quick: "No se perdió nada, y nadie espera.", risk: (n: number): string => `Pero si un día algo se cuela, son hasta $${n} cada vez. El límite es lo que aceptas perder.`,
    },
    buffet: {
      q: "¿Cuál es la regla?", none: "Ninguna", trips: (n: number): string => `${n} viajes por persona`, grams: (n: number): string => `${n / 1000} kg por persona`, g: (n: number): string => `${n} g`, gone: (n: number): string => `Se acabó la comida, y ${n} personas siguen con hambre.`, pot: (who: string): string => `${who} vino con una olla.`, same: "No cambió nada.", twice: (who: string): string => `¡${who} solo va dos veces! Lo que importa no es cuántas veces, sino cuánto cada vez.`,
      good: "Hay comida para todos, y sobra.", why: "Quien come poco puede ir las veces que quiera. El límite se pone en lo que se acaba: la comida.",
    },
    whisper: {
      q: "¿Cuándo piensa tu amigo?", each: "Después de cada letra", pause: "Cuando paras un momento", who: "¿Qué amigo?", quick: "Uno rápido, que sabe un poco", wise: "Uno que sabe mucho, y se toma su tiempo", rail: "Lo que escribes, y dónde llega la ayuda", here: "aquí llega la ayuda", asked: "Veces que piensa", shown: "Veces que llega a tiempo",
      bin: (n: number): string => `${n} veces pensó para nada.`, already: "Cuando iba a hablar, ya habías escrito otra letra.", end: "Solo llega al final, cuando ya terminaste.", knows: "Habría dicho algo muy bueno. Pero tarde no sirve. Este amigo es mejor para otro tipo de pregunta.", good: "Piensa tres veces, y las tres sirven.", why: "Espera a que pares, y contesta antes de que sigas. Ese es todo el secreto.",
    },
    totals: {
      ticket: "Ticket", what: "Qué", price: "Precio", total: "Total del ticket", q: "¿Qué columna sumas?", byTotal: "El total del ticket", byPrice: "El precio", back: (who: string): string => `${who} devolvió el pastel. ¿Es una venta?`, yes: "Sí, se vendió", no: "No, réstalo", sold: "«Vendimos…»",
      wrong: (n: number): string => `$${n}. Parece un número como cualquier otro, y está mal.`, dup: (n: number, times: number): string => `El ticket de $${n} ocupa ${times} líneas, así que lo sumaste ${times} veces. A nadie le sale un mensaje de error.`, good: (n: number): string => `$${n}. Está bien.`, both: (a: number, b: number): string => `Pero $${a} y $${b} son correctos los dos: depende de qué quiere decir «vendimos». Pregunta, o di cuál usaste.`,
    },
    smudges: {
      q: "¿Qué revisas antes de pagar? (Puedes elegir varias.)", sum: "Que la suma dé", digit: "Que el último dígito de la cuenta cuadre", known: "Que sea la cuenta de siempre", account: (x: string): string => `Cuenta ${x}`, usual: (x: string): string => `la de siempre: ${x}`, first: "es su primera factura", look: "La mira una persona", oops: "Pagada, y estaba mal", paid: "Pagada",
      out: "Errores que se pagaron", yours: "Facturas que miras tú", of: (a: number, b: number): string => `${a} de ${b}`, wrong: (n: number): string => n === 1 ? "Todavía se cuela un error." : `Se cuelan ${n} errores.`, nobody: "Y nadie se dio cuenta: se ven igual que las demás.", more: "Cada revisión atrapa un tipo de error, y no ve los otros.",
      good: (a: number, b: number): string => `No se cuela ninguno, y miras ${a} de ${b}.`, why: "La última se leyó perfecto. Lo que había cambiado era la cuenta: alguien se hacía pasar por la tienda.",
    },
    poll: {
      prank: "La nota de broma…", stays: "Está en el montón", goes: "No está", q: "¿Cómo lo resumes?", tell: "Una persona lee todo y me cuenta", chain: "Dos leen la mitad cada una, y otra junta lo que dicen", stroke: "Un palito en la lista por cada cosa", like: (n: number): string => `${n} contentos`, hate: (n: number): string => `${n} con quejas`,
      best: "«¡Son los mejores de la tienda!»", some: "«A la gente le gusta la batería. Algunos tuvieron problemas.»", vague: "«Son buenos, con algunas quejas.»", obeyed: "Quien leía hizo lo que decía la nota.", three: "Y desaparecieron tres personas con el cable roto.", better: "No es falso.", many: "Pero ¿cuántos son «algunos»? Nadie puede comprobarlo.", lost: "Se perdió el cable.", half: "Cada vez que alguien resume un resumen, se pierde un poco más.",
      one: "La broma suma un solo palito.", exact: "Tres con el cable roto, y cuatro contentos con la batería.", why: "Puedes señalar cada número: estas son las notas que lo dicen. La frase se escribe después, a partir de la lista.",
    },
    library: {
      q: "¿A cuántos amigos mandas?", bring: "¿Qué te traen?", books: "Los libros, enteros", notes: "Dos páginas: lo importante, y dónde lo dice", time: "Tardan", h: (n: number): string => `${n} horas`, pages: "Páginas en tu escritorio", pizzas: "Pizzas que debes",
      heap: (n: number): string => `${n} páginas en tu escritorio.`, fits: (n: number): string => `Esta tarde puedes leer ${n}. El resto quedará sin leer, y no sabrás qué parte era la importante.`, idle: (n: number): string => `${n} amigos no tienen nada que hacer.`, owe: "Eran cinco preguntas. Y le debes una pizza a cada uno.", slow: (n: number): string => `Está bien resumido, pero tardan ${n} horas.`, apart: "Las preguntas no dependen unas de otras: se pueden investigar al mismo tiempo.",
      good: (h: number, p: number): string => `${h} horas, y ${p} páginas.`, why: "Una pregunta para cada uno, y tú lees solo lo importante. Si dudas de algo, sabes qué libro abrir.",
    },
    phones: {
      q: "¿Cómo las llamas?", row: "Una después de otra", once: "Todas a la vez", hang: "¿Cuándo cuelgas?", never: "Cuando contesten todas", after: (n: number): string => `A los ${n} segundos`, rail: "Las ocho tiendas", s: (n: number): string => `${n} s`, no: "no", answer: "Contestan", of: (a: number, b: number): string => `${a} de ${b}`, wait: "Esperas",
      long: (n: number): string => `${n} segundos al teléfono.`, time: "Sumas la espera de todas. No dependen unas de otras: llámalas a la vez.", slowest: (n: number): string => `${n} segundos, por culpa de una sola tienda.`, one: "Todas a la vez, esperas a la más lenta. Y siempre hay una lenta.", more: (a: number, n: number): string => `${a} respuestas, en ${n} segundos.`, worth: "Dos precios más, y el triple de espera. ¿Te vale la pena?",
      good: (a: number, n: number): string => `${a} precios en ${n} segundos.`, why: "Alcanza para responder. Faltan las lentas, y nadie se dio cuenta.",
    },
    silence: {
      q: "El asistente habla cuando…", after: (n: number): string => `Hay ${n} s de silencio`, sense: "La frase suena terminada", you: "Quien llama", it: "El asistente", cut: "¡Muy bien! ¿Y qué más…?", ok: "Claro.", later: (n: number): string => `${n} s después`, cuts: "Veces que interrumpe", quiet: "Silencio antes de contestar", s: (n: number): string => `${n} s`,
      rude: (n: number): string => `Interrumpe ${n} veces.`, think: "Quien lee un número en voz alta para entre dígito y dígito. Todavía no hay que contestarle.", once: "Interrumpe una vez, y ya es lento.", slow: "Esperar un poco más ayuda con el número, pero no con quien está pensando en el día.", long: "No interrumpe nunca. Y no hay quien lo aguante.", hello: "Después de cada frase, dos segundos de nada. La gente dice: «¿Hola? ¿Sigue ahí?».",
      good: "Contesta enseguida, y no interrumpe.", why: "«Mi número es 4… 4…» no es una frase terminada, por largo que sea el silencio. Escuchas lo que se dice, no solo el reloj.",
    },
    target: {
      who: "¿Quién dispara?", q: "¿Cuándo pintas el blanco?", after: "Después, alrededor de cada flecha", before: "Antes de disparar", rail: "La pared, con las flechas y lo que está pintado", red: "pintado", hits: "En el blanco", of: (a: number, b: number): string => `${a} de ${b}`, all: "¡Seis de seis!", nothing: "Mira a la otra persona. También seis de seis. Cuando una prueba se aprueba siempre, no te dice nada.",
      good: (who: string): string => `${who} tiene buena puntería.`, now: (who: string): string => `Ahora sí quiere decir algo. Mira cómo le va a ${who}.`, not: (who: string): string => `A ${who} le falta practicar.`, why: "Es una mala noticia, y muy útil: te enteraste aquí, y no en la competencia.",
    },
    reception: {
      q: "¿Quién llama al taxi?", each: "Cada equipo, con su propia cuenta", shared: "Todo el mundo, con la misma tarjeta", desk: "La recepción, y cada equipo tiene su tarjeta", today: "Y hoy…", lost: "Alguien pierde una tarjeta", bill: "La cuenta llega al triple", strike: "La empresa de taxis hace huelga", rail: "Los seis equipos", hit: "Equipos con algo que resolver", desks: "Quiénes se enteraron", of: (a: number, b: number): string => `${a} de ${b}`,
      says: {
        each: { lost: [(): string => "Se detiene un solo equipo.", "Eso funciona bien. Ahora mira la cuenta, y la huelga."], bill: [(): string => "Seis cuentas, y nadie las suma.", "Para saber cuánto es en total, hay que preguntar seis veces."], strike: [(): string => "Seis equipos buscan otra empresa.", "Cada uno por su lado, y todos a la vez."] },
        shared: { lost: [(): string => "Nadie tiene taxi.", "La tarjeta se canceló, y era la de todo el mundo."], bill: [(): string => "Nadie sabe quién fue.", "En la cuenta hay un solo nombre: el de la empresa."], strike: [(): string => "Seis equipos aprenden otro número.", "Todos llamaban directo a la empresa de taxis."] },
        desk: { lost: [(): string => "Se detiene un solo equipo.", "Esa tarjeta se cancela, y los demás siguen."], bill: [(who: string): string => `Fue ${who}.`, "La recepción anota cada viaje, con su equipo."], strike: [(): string => "Solo se enteró la recepción.", "Llama a otra empresa. Los equipos siguen diciendo «un taxi, por favor»."] },
      } as Record<"each" | "shared" | "desk", Record<"lost" | "bill" | "strike", [(who: string) => string, string]>>,
    },
    vacuums: {
      q: "Antes de que salga cada robot…", leave: "Dejas el piso como está", drop: (n: number): string => `Tiras ${n} migas otra vez`, many: "¿Cuántas vueltas cada uno?", goes: (n: number): string => n === 1 ? "1 vuelta" : `${n} vueltas`, go: "Vuelta", one: "Robot A", two: "Robot B", of: (a: number, b: number): string => `${a} de ${b}`,
      beat: (a: number, b: number): string => `${a} a ${b}. ¡Qué paliza!`, clean: (n: number): string => `Pero A salió primero, y B encontró el piso ya limpio: quedaba ${n}.`, nothing: "Y desde la segunda vuelta no queda nada que juntar. Cuatro vueltas para nada.", close: (a: number, b: number): string => `${a} a ${b}, gana A.`, luck: "Por una miga. ¿Lo comprarías por eso? Prueba más veces.",
      good: (a: number, b: number): string => `${a} a ${b}: es mejor B.`, why: "A tiene días en que deja la mitad. Con una sola vuelta, habrías comprado el que no era.",
    },
    barbers: {
      q: "¿Con quién va cada persona?", free: "Con quien esté libre", usual: "Siempre con quien conoce su corte", wise: "Con quien vaya a terminar primero", at: "Minuto", who: "Llega", chair: "Va con", out: "Sale en", tells: "explica el corte", min: (n: number): string => `${n} min`, told: "Veces que se explica el corte", slow: "Quien más tarda",
      tell: (n: number): string => `El corte se explica ${n} veces.`, again: (a: number, b: number): string => `Cada vez son ${a} minutos en lugar de ${b}. Mira: un corte que alguien ya conocía fue a otra silla.`, queue: (n: number): string => `Nadie explica nada dos veces. Y alguien pasa ${n} minutos ahí.`, idle: (who: string): string => `Todo el mundo espera a ${who}, y las otras sillas están casi vacías.`,
      good: (n: number): string => `Nadie tarda más de ${n} minutos.`, why: "Van con quien ya los conoce. Y si hay mucha fila, conviene explicarlo una vez más.",
    },
    boots: {
      q: (n: number): string => `¿Cuándo dices que calzas ${n}?`, after: (n: number): string => `Cuando ya trajeron las ${n} más parecidas`, before: "Antes de que vayan al depósito", list: "Lo vendido se anota…", night: "Cada noche", now: "En el momento", rail: "El depósito: primero las más parecidas", sold: "vendida", yours: "para ti", oops: "¡ya no!", brought: "no", take: "Pares que te puedes llevar", sad: "Pares que ya se habían vendido",
      none: (n: number): string => `Trajeron ${n} cajas, y no te puedes llevar ninguna.`, morning: "Cuatro no son de tu número. Y la que sí lo es se vendió esta mañana.", honest: "Al menos no te mostraron una ya vendida. Pero las demás siguen sin ser de tu número.", some: (a: number, b: number): string => `${a} pares, y ${b} decepciones.`, stale: "Se vendieron esta mañana, y la lista es la de anoche.",
      good: (n: number): string => `${n} pares, todos de tu número.`, why: "Cuáles se parecen a la foto no cambia: se decide con calma. El número y lo que queda se miran ahora, y antes de ir a buscar.",
    },
    bookshop: {
      q: "¿Cuándo lees los libros?", each: "Cuando alguien pregunta", once: "Una vez, cuando llegan, y escribes una ficha", many: "Clientes de hoy", hours: "Horas de lectura hoy", staff: "Personas que necesitas", h: (n: number): string => `${n} h`,
      one: (n: number): string => `${n} horas, para un solo cliente.`, tomorrow: "Y con quien entre después, empiezas de nuevo.", lots: (a: number, b: number): string => `${a} horas. Necesitas ${b} personas.`, same: (n: number): string => `Todas leen los mismos ${n} libros, una y otra vez.`, equal: (n: number): string => `${n} horas, igual que antes.`, bring: "Con un solo cliente, las fichas no sirven de nada. Trae más.",
      good: (a: number, b: number): string => `${a} horas, con ${b} clientes.`, why: "Lees cuando llega un libro, no cuando llega una persona. Para cada cliente, solo miras las fichas.",
    },
    mixer: {
      q: "¿Qué pone una publicación por encima de otra?", likes: "A cuántas personas les gusta", comments: "Cuántas personas la comentan", all: (a: number, b: number): string => `Todo: 1 por cada me gusta, ${a} por cada comentario, y ${b} menos por cada persona que la oculta`, what: (a: number, b: number, c: number): string => `les gusta a ${a} · comentan ${b} · ocultan ${c}`, points: (n: number): string => `${n} puntos`, out: (n: number): string => `${n}: no se muestra`.replace("-", "−"), hide: "Cuántas personas ocultan la primera", of: (n: number): string => `${n} de 100`,
      joke: "Primero va el chiste que está en todas partes.", tired: "A mucha gente le gusta, y mucha está harta. Los me gusta cuentan solo la mitad.", fight: "Primero va la pelea.", leave: "Nada se comenta tanto como lo que da rabia. El número sube, y la gente se va de mal humor.",
      good: "La boda, después la calle, y después el resto.", why: "Ocultar algo dice mucho, así que resta mucho. Esos números no los encuentra una máquina: alguien tiene que decidir qué importa.",
    },
    poster: {
      q: "¿A quién le das la pared?", pays: "A quien paga más", liked: "A quien le interesa a más gente", both: "Lo que paga × cuántas veces", guess: (who: string): string => `${who}: ¿cuántas personas crees que comprarán?`, right: (n: number): string => `${n}, y así fue`, wrong: (n: number): string => `${n}, demasiadas`, of: (n: number): string => `${n} de cada 10,000 personas`, earn: "Lo que ganas",
      dear: (n: number): string => `$${n}.`, nobody: "Paga mucho, pero casi nadie compra un anillo camino a casa.", cheap: (n: number): string => `$${n}.`, little: "Todo el mundo quiere un globo. Y cada globo te deja 5 centavos.", hoped: (a: number, b: number): string => `Esperabas $${a}, y ganaste $${b}.`, quiet: "La cuenta estaba bien hecha. Lo que estaba mal era el cálculo de cuántas, y nadie te avisa: simplemente ganas menos.",
      good: (n: number): string => `$${n}, lo máximo posible.`, why: "Ni quien paga más ni quien gusta más: un número por el otro. Por eso tu cálculo de cuántas tiene que ser bueno.",
    },
    doubts: {
      q: "¿A quién le vendes?", all: "A todo el mundo", line: (n: number): string => `A nadie con más de ${n} de 100 de duda`, each: "En cada caso, lo que cueste menos", odds: (n: number): string => `De cada 100 así, ${n} son un engaño`, yes: "Vendido", ask: "Pides un documento", no: "Dices que no", cost: "Lo que te cuesta, en promedio",
      lose: (n: number): string => `$${n}.`, few: "Pocos son un engaño. Pero uno de ellos se lleva $900.", better: (n: number): string => `$${n}. Mejor, y muy raro.`, odd: (a: string, x: number, b: string, y: number): string => `Dijiste que no a «${a}», de $${x}, y que sí a «${b}», de $${y}, sin preguntar nada.`,
      good: (n: number): string => `$${n}.`, why: "Si hay poco que perder, vendes. Si hay mucho y dudas, preguntas. Solo dices que no cuando es casi seguro. Y rechazar a alguien honesto también te cuesta: no vuelve.",
    },
    sieves: {
      q: "¿Por dónde pasan las notas antes de llegar a una persona? (Puedes elegir varios.)", list: "Una lista de notas que ya se prohibieron", quick: "Una mirada rápida: resuelve lo que está claro", careful: "Alguien que sabe las reglas, a 1 centavo por nota", people: "Notas que llegan a una persona", time: "Tiempo de lectura", paid: "Pagado a quien sabe las reglas", h: (n: number): string => `${n} horas`, m: (n: number): string => `${n} min`,
      all: (n: string): string => `${n} de lectura, cada día.`, easy: "Y casi todas dicen «perdí mi bufanda».", still: (n: string): string => `Todavía ${n}.`, close: "Lo claro ya está resuelto. Quedan las raras, que son pocas: ¿quién podría ayudar con esas?", hello: "Las prohibidas son pocas. Lo que llena el día son las claras.", dear: (n: number): string => `$${n} por día.`, expert: "Le pagas a quien más sabe para que lea «perdí mi bufanda». Pon antes algo rápido.",
      near: (a: string, b: number): string => `${a} para las personas, y $${b}.`, twice: "Muy bien. Pero las que ya habías prohibido se leen otra vez, como si fueran nuevas.", good: (a: string, b: number): string => `${a} para las personas, y $${b}.`, why: "Primero lo barato, para muchas. Al final lo caro, para pocas. Y las peores, ya conocidas, quedan fuera al instante.",
    },
    learner: {
      q: (n: number): string => `¿Qué practica en las ${n} clases?`, most: "Lo que aparece más", even: "Un poco de todo", worst: "Lo que le sale peor", exam: "¿Cuándo aprueba?", mean: (n: number): string => `Si el promedio es ${n} o más`, all: (n: number): string => `Si saca ${n} o más en cada camino`, road: (x: string, n: number): string => `${x} (${n} de cada 100 km)`, average: "Promedio",
      passes: (n: number): string => `Aprueba, con ${n}.`, hides: (x: string, n: number): string => `Mira «${x}»: ${n}. Como aparece tan poco, el promedio no lo nota.`, blind: "Esta es la buena. Y el promedio es casi el mismo que con las otras: solo con ese número, no podrías distinguirlas.", fails: (x: string, n: number): string => `No aprueba: «${x}», ${n}.`, here: "Mejor enterarse aquí que en la calle. Ahora sabes qué practicar.",
      good: "Aprueba, y te subirías a ese auto.", why: "Practicó donde se equivocaba, y nada quedó escondido detrás del promedio.",
    },
    chef: {
      q: "¿En qué usas tu semana?", cook: "Cocinar, todos los días", teach: (n: number): string => `Primero, un día con cada una de las ${n} personas que cocinan`, when: "Cuentas los platos después de…", week: (n: number): string => `una semana (${n} días)`, month: (n: number): string => `un mes (${n} días)`, dishes: (n: number): string => `${n.toLocaleString("en-US")} platos`, away: "El día que te enfermas",
      best: "Gana cocinar.", look: "Nadie cocina tanto como tú. Ahora mira el mes entero, y el día que te enfermas.", fewer: (n: number): string => `${n} platos menos.`, wait: "Pasaste cuatro días enseñando, y todavía no se nota. Cuéntalos otra vez después de un mes.", stuck: (n: number): string => `Estás perdiendo ${n} platos.`, only: "Nadie cocina mejor que tú, y nadie más cocina bien.", good: (n: number): string => `${n} platos más.`, why: "Cocinas menos, y se cocina más. Y si te enfermas, la cocina sigue.",
    },
    neighbours: {
      q: "¿A quién vas a ver antes de la reunión?", rail: "La votación de mañana", yes: "sí", no: "no", keen: "«¡Ya era hora!»", nobody: "«A mí nadie me dijo nada de esto.»", already: "Ya estaba de acuerdo. Tomaron un café.", votes: "Votos por el ascensor", of: (a: number, b: number): string => `${a} de ${b}`,
      lost: (n: number): string => `${n} a favor. No hay ascensor.`, surprise: "Se enteraron delante de todo el mundo. Quien se lleva una sorpresa dice que no, por si acaso.", still: (a: number, b: number): string => `${a} a favor, y necesitas ${b}.`, more: "Quien ya habló contigo vota que sí. Mira quién dice que no, y por qué.", enough: (n: number): string => `${n} a favor. Se aprueba.`, quiet: "Pero alguien pierde algo, y no lo escuchaste. Después te puede complicar las cosas.", good: "La reunión dura diez minutos.", why: "Todo se había dicho antes, de a una persona. Y mira: el plan mejoró con lo que te contó cada quien.",
    },
    mechanic: {
      q: "¿En qué orden te lo cuentan?", found: "Como lo fueron descubriendo", useful: "Primero, qué hay que hacer", how: "Escuchas durante…", secs: (n: number): string => `${n} segundos`, rail: "Lo que dice el taller", missed: "ya no escuchabas", knows: "Lo que necesitabas saber", of: (a: number, b: number): string => `${a} de ${b}`,
      lost: "«Sí, sí… ¿pero es grave?»", end: "Lo importante estaba al final, y tú ya no estabas.", luck: "Llegaste, porque no tenías apuro.", busy: "Prueba en un día de solo 10 segundos.", good: "Ahora puedes decidir.", why: "Qué hacer, cuánto cuesta y qué pasa si no lo haces. Lo demás, si preguntas.",
    },
    leak: {
      q: "¿Qué va primero?", find: "Buscar de dónde sale", tap: "Cerrar la llave principal", who: "¿Quién dirige?", all: "Nadie: todo el mundo corre", one: "Una persona, que no toca el agua", minutes: "Sale agua durante", min: (n: number): string => `${n} min`, water: "Agua en el piso", l: (n: number): string => `${n} litros`,
      wet: (n: number): string => `${n} litros.`, mess: "Todo el mundo mira debajo del mismo lavabo, y nadie cerró la llave.", cause: "Una persona dirige, y bien. Pero mientras buscan el agujero, en el piso de abajo sigue lloviendo.", better: (n: number): string => `${n} litros.`, thought: "Tres personas creyeron que la cerraba otra.", good: (n: number): string => `${n} litros, y un trapeador.`, why: "Una persona dirige, otra cierra la llave, otra le avisa al vecino. El agujero se busca después, y en seco.",
    },
    stuck: {
      q: "¿A quién vas a ayudar?", how: "¿Qué haces?", tell: "Se lo explicas", ask: "Le haces preguntas", open: "Le abres una puerta", done: "Personas que ya avanzan", of: (a: number, b: number): string => `${a} de ${b}`, start: "Lee qué le pasa, y elige cómo ayudar.", yes: "Eso es.", no: "No es eso lo que falta.", why: "Las tres estaban atascadas, y ninguna por lo mismo. Antes de ayudar, mira qué falta.",
    },
    tale: {
      q: "¿Qué cuentas? (Toca algo para quitarlo.)", secs: (n: number): string => `${n} s`, rail: "Lo que quieren saber", where: "Qué pasaba", mine: "Qué te tocaba a ti", did: "Qué hiciste", end: "Cómo terminó", learnt: "Qué aprendiste", time: "Cuánto dura",
      long: (n: number): string => `Más de ${n} segundos.`, sleep: "Ya miran el reloj, y todavía no llegaste a lo que hiciste. ¿Qué podrías quitar?", gap: "Falta algo.", which: (x: string): string => `Te lo van a preguntar: «¿${x.toLowerCase()}?».`, fits: "Cabe, y todavía hay algo que no dice nada de ti.", cut: "Quítalo también: nadie lo va a extrañar.", good: (n: number): string => `${n} segundos, y está todo.`, why: "La mitad del tiempo se va en lo que hiciste. Y queda tiempo para que pregunten.",
    },
    motto: {
      q: "¿Qué escribes en el refrigerador?", nothing: "Nada: se conversa cada vez", talk: (n: number): string => `Se conversa: ${n} min`, time: "Discusiones de esta semana", min: (n: number): string => `${n} min`,
      lots: (n: number): string => `${n} minutos.`, again: "Y la semana que viene, las mismas seis.", same: (n: number): string => `${n} minutos, los mismos.`, agree: "Todo el mundo está de acuerdo. Por eso no resuelve nada: no le dice que no a nadie.", good: (a: number, b: number): string => `${a} de ${b}, sin conversar.`, why: "Dice que no a algunas cosas, y por eso sirve. Lo del gato es distinto: eso sí merece una charla.",
    },
    blueprint: {
      q: "¿A quién le muestras el plano?", rail: "Lo que ven", paper: "En papel", built: "Con la casa hecha", somebody: "Alguien", rubber: "una goma de borrar", zero: "nada", cost: "Lo que cuesta arreglarlo",
      lots: (x: string): string => `${x}.`, hammer: "Todo el mundo lo nota cuando viene a ver la casa. Y ahora se arregla a martillazos.", nice: "«¡Qué bonita!»", who: "Se lo mostraste a quien te iba a decir que sí. Busca a quien podría decirte que no.", left: (n: number, x: string): string => `${n === 1 ? "Quedó una cosa" : `Quedaron ${n} cosas`} sin ver: ${x}.`, ask: "¿Quién no lo miró, y va a tener que vivir o trabajar con esto?", good: "Todo se arregló con una goma de borrar.", why: "Son las mismas fallas. Lo único que cambió es cuándo se vieron.",
    },
    oddities: {
      q: "¿Qué haces con estas cosas?", take: "Quitarlas todas", leave: "No tocar nada, por si acaso", read: "Leer la nota que tiene cada una", broken: "Cosas que rompiste", junk: "Cosas inútiles que quedan", nothing: "No pasa nada.", works: "Funciona.", dust: "Hace años que no sirve para nada.", stays: "Se queda", goes: "Se va",
      oops: (n: number): string => `Rompiste ${n}.`, knew: "Parecían tonterías. Quien las puso ahí sabía algo que tú no.", safe: "No se rompió nada.", fear: (n: number): string => `Pero ${n} cosas no sirven, y nadie se atreve a tocarlas. En diez años serán veinte.`, good: "Sabes cuáles hacen falta, y cuáles no.", why: "La nota no dice qué es: eso se ve. Dice por qué, y hasta cuándo.",
    },
    tattoo: {
      q: "¿Cuáles piensas con calma?", all: "Todas", none: "Ninguna: la primera idea", hard: "Solo las difíciles de deshacer", slow: (n: number): string => `Lo piensas ${n} días`, wrong: "La primera idea… y era mala", right: "La primera idea, y era buena", thinking: "Días pensando", undoing: "Días deshaciendo", days: (n: number): string => `${n}`,
      late: (n: number): string => `${n} días pensando.`, dinner: "Tres fueron para decidir dónde cenar esta noche.", regret: (n: number): string => `${n} días deshaciendo.`, ink: "Casi todos, por el tatuaje. Lo demás se arregla en un momento.", good: (n: number): string => `${n} días en total.`, why: "En lo que se deshace fácil, equivocarse cuesta menos que pensar. En lo demás, no.",
    },
    moped: {
      q: "¿Qué cuentas?", price: "Solo lo que cuesta comprarla", everything: "Y gasolina, arreglos y seguro", when: "¿Durante cuánto tiempo?", first: "El primer mes", years: (n: number): string => `${n} años`, buys: "Comprar la moto", keeps: "Mantenerla", hires: "La empresa de envíos", month: (x: string): string => `${x} al mes`, own: "Tu propia moto", hire: "La empresa",
      early: "En un mes, no hay comparación.", longer: "Mira los tres años que la vas a tener.", cheap: (x: string): string => `¡Gana la moto, por ${x}!`, forgot: "O eso parece. Una moto gasta gasolina, se rompe y necesita seguro.", good: (x: string): string => `Gana la empresa, por ${x}.`, why: "Comprarla era la parte barata. Y nadie elige una pizzería por su moto.",
    },
    mess: {
      q: (n: number): string => `Tienes ${n} horas. ¿Por dónde empiezas?`, ugly: "Por lo más feo", lost: "Por lo que más tiempo te quita", mess: (n: number): string => `desorden: ${n} de 5`, what: (a: number, b: number, c: number): string => `${b ? `Te quita ${a} min, ${b} ${b === 1 ? "vez" : "veces"} al mes` : "Nadie las abre nunca"} · ${c} h para ordenar`, tidy: "Ordenado", saved: "Tiempo que ganas cada mes", min: (n: number): string => `${n} min`,
      pretty: (x: string, n: number): string => `«${x}», impecable: ${n} minutos al mes.`, keys: "Quedó precioso. Y mañana vas a buscar las llaves otra vez.", good: (n: number): string => `${n} minutos, todos los meses.`, why: "El garaje sigue siendo un desastre, y no importa: entras una vez al mes. Conviene arreglar aquello con lo que tropiezas cada día.",
    },
    robot: {
      q: "¿Cómo eliges su primer trabajo?", wow: "Lo que mejor queda en la foto", add: "Sumando las notas", times: "Multiplicando las notas", job: "Trabajo", marks: ["Ayuda", "¿Puede?", "Si falla"], first: (x: string): string => `«${x}».`, photo: "Salió en el periódico. Al día siguiente lo guardaron.",
      hidden: "Tenía un uno, y la suma lo escondió: dos cincos lo tapan.", why: "Al multiplicar, un solo uno lo hunde todo. Es aburrido, y por eso es un buen comienzo: el segundo trabajo ya viene en camino.",
    },
    gps: {
      q: "¿Cómo averiguas si sirve?", feel: "Te pregunto qué sientes", before: "Comparo con el mes pasado", friend: "Y con alguien del barrio que no tiene la app", quote: "«¡Llego mucho antes! Me debe ahorrar 8 minutos.»", last: "el mes pasado", now: "este mes", mine: (x: string): string => `Tú, ${x}`, theirs: (x: string): string => `Sin la app, ${x}`, min: (n: number): string => `${n} min`,
      saves: (n: number): string => `Te ahorra ${n} minutos.`, watch: "O eso dices. Nadie miró el reloj.", other: "El reloj no miente. ¿Pero la app fue lo único que cambió este mes?", good: (n: number): string => `Te cuesta ${n} minutos.`, why: (n: number): string => `Son las vacaciones de la escuela: sin ninguna app, esa persona llega ${n} minutos antes. Tú, solo 6.`,
    },
    lemonade: {
      q: "¿Qué miras?", total: "Lo que gasté", each: "Lo que me cuesta cada jugo", sold: (x: string, n: number): string => `${x} (${n} jugos)`,
      alarm: (x: string): string => `Lo peor es ${x}.`, wait: "Casi cierras el puesto. ¿Pero por qué gastaste tanto? Mira cuántos vendiste.", good: (x: string): string => `No: lo peor es ${x}.`, why: "Marzo fue el mejor: se gastó más porque se vendió más. En abril gastaste menos, y cada jugo te costó casi el doble.",
    },
    parade: {
      q: "¿Qué hacen primero?", easy: "Lo que ya saben hacer", fresh: (x: string): string => `${x}: nadie hizo uno nunca`, when: "Miras cómo va en…", week: (n: number): string => `la semana ${n}`, end: "El final", rail: "La carroza", wait: "todavía no", done: (n: number): string => `lista, en ${n} semanas`, twice: (n: number): string => `no encaja: otras ${n} semanas`, ready: "Piezas listas", of: (a: number, b: number): string => `${a} de ${b}`, total: "Se termina en la semana", weeks: (n: number): string => `${n}`, day: "El desfile es en la semana",
      proud: (a: number, b: number): string => `${a} de ${b} listas. ¡Qué bien va!`, look: "Eso le cuentas a todo el mundo. Ahora mira el final.", slow: (a: number, b: number): string => `${a} de ${b} listas. Parece que va más lento.`, but: "Pero lo difícil ya está, y sabes qué tamaño tiene. Mira el final.", late: (n: number): string => `${n} semanas tarde. El desfile ya pasó.`, wide: (n: number): string => `El motor salió más grande, y lo que ya estaba hecho no encajó. ${n} semanas, otra vez desde cero.`, good: (n: number): string => `Lista, y ${n === 1 ? "sobra una semana" : `sobran ${n} semanas`}.`, why: "El motor salió igual de grande. Pero todavía no habían hecho nada más, así que todo se hizo a su medida.",
    },
    airport: {
      q: "¿Cuánto antes sales?", before: (n: number): string => `${n} min antes`, last: "Lo que tardaste las últimas diez veces (en minutos)", fly: "habrías llegado", miss: "lo habrías perdido", ok: "Habrías llegado a tiempo", of: (a: number, b: number): string => `${a} de ${b}`, wait: "Habrías esperado allí", min: (n: number): string => `~${n} min`,
      half: (a: number, b: number): string => `${a} veces de ${b}.`, usual: (n: number): string => `«Suelo tardar ${n}» es verdad. Y con eso pierdes la mitad de los aviones: los días malos se tarda mucho más.`, good: (a: number, b: number): string => `${a} veces de ${b}, y un café.`, why: "Así se puede decir: «una hora, con 80% de certeza». No es un número: es un número y cuánto confías en él.", all: "No lo habrías perdido nunca.", dear: (n: number): string => `Pero casi siempre llegarías ${n} minutos antes, por un solo día con un accidente. ¿Vale la pena? Depende del avión.`,
    },
    faults: {
      q: "Toca en el orden en que las arreglas", item: (x: string, c: number, d: number): string => `${x} · $${c} al día · ${d} ${d === 1 ? "día" : "días"} de arreglo`, rail: "Tu orden", day: (n: number): string => `Día ${n}`, sum: (c: number, d: number, n: number): string => `$${c} al día, durante ${d} ${d === 1 ? "día" : "días"}: $${n}`, lost: "Lo que pierdes", low: "Tu mejor intento",
      start: "¿Cuál va primero?", next: "¿Y ahora?", good: (n: number): string => `$${n}. No se puede menos.`, why: (x: string): string => `Primero «${x}»: en un día está listo, y deja de costarte. Lo que cuesta cada día, dividido por lo que tarda.`, more: (n: number): string => `$${n}. Hay un orden mejor.`, dear: (n: number): string => `Empezaste por lo que más cuesta, y todo lo demás lo espera ${n} días.`, try: "Prueba otro. ¿Qué es rápido y cuesta mucho?",
    },
    toys: {
      q: "¿Por qué le pagas?", toy: (n: number): string => `${n} centavos por juguete recogido`, minute: (n: number): string => `${n} centavos por minuto ordenando`, room: "Por nada: miran el cuarto en familia", picked: "Juguetes recogidos", took: "Tardó", min: (n: number): string => `${n} min`, left: "Juguetes en el piso, al final", paid: "Pagaste",
      record: (n: number): string => `¡${n} juguetes! ¡Un récord!`, throws: (n: number): string => `Solo hay ${n}. Los recoge, los tira y los vuelve a recoger. El cuarto está como antes.`, hours: (n: number): string => `${n} horas, para un cuarto.`, slow: "Quedó ordenado. Un juguete, un descanso, otro juguete: ¿para qué apurarse?", good: (n: number): string => `${n} minutos, y está ordenado.`, why: "No es que se porte mal. Si pagas por un número, te dan ese número.",
    },
    resume: {
      q: "¿Qué le dices?", nice: "«¡Está genial!»", all: "Todo, según lo vas viendo", key: "Primero, lo que no puede salir así", rail: "Lo que notaste", must: "Hay que corregirlo:", maybe: "Si quieres:", done: (n: number): string => `corregido, ${n} min`, late: "no alcanzó el tiempo", silent: "lo viste, y no dijiste nada", count: "Errores graves corregidos", of: (a: number, b: number): string => `${a} de ${b}`,
      sent: "Sale como estaba.", quiet: "Queda feliz, hasta que nadie llama. Tú habías visto por qué, y no lo dijiste.", pretty: (n: number): string => `${n} cosas corregidas. Quedó precioso.`, phone: "Y nadie puede llamar: el teléfono estaba mal. Se lo dijiste, sí, pero en quinto lugar, como si fuera una coma más.", good: "Ahora sí pueden llamar.", why: "Lo grave va primero, y lo demás dice «si quieres». Sobre la letra, que decida quien firma el CV.",
    },
    jury: {
      q: "¿Cómo se ponen las notas?", aloud: (x: string): string => `En voz alta. Empieza ${x.charAt(0).toLowerCase()}${x.slice(1)}`, write: "Cada quien escribe la suya, y después hablan", judge: "Jurado",
      wins: (x: string): string => `Gana ${x}.`, same: (x: string): string => `A ${x.charAt(0).toLowerCase()}${x.slice(1)} le gustó, y nadie se animó a decir algo muy distinto. Cuatro jurados, una opinión.`, luck: (x: string): string => `Ahora copian a ${x.charAt(0).toLowerCase()}${x.slice(1)}. Cambió quien gana, y nadie cantó distinto: depende de quién habla primero.`, good: "Ahora hay cuatro opiniones. Tres personas vieron lo mismo, y una no. De eso se conversa.",
    },
    treehouse: {
      q: "¿Cuál cuentas?", rail: "Lo que te preguntan", blank: "«No sé, eso no lo hice yo»", known: "Preguntas que sabes contestar", of: (a: number, b: number): string => `${a} de ${b}`, score: (a: number, b: number): string => `${a} de ${b}.`,
    },
    chilly: {
      q: "¿Qué le preguntas a tu tía?", rail: "Lo que puede ser", no: "no es eso", cost: (n: number): string => `$${n.toLocaleString("en-US")}`, free: "gratis", left: "Lo que todavía puede ser", of: (a: number, b: number): string => `${a} de ${b}`,
      blind: (n: number): string => `Pueden ser ${n} cosas.`, start: (x: string, n: number): string => `¿«${x}»? Son $${n.toLocaleString("en-US")}, y quizás la casa sigue igual de fría. Primero pregunta.`, fewer: (n: number): string => `Quedan ${n}.`, more: "La lista ya es más corta. Haz otra.",
      found: (x: string, n: number): string => `${x}: $${n}.`, saved: (n: number, q: number): string => `Esta noche tu tía duerme sin frío. ${q} preguntas, y no gastaste $${n.toLocaleString("en-US")} para nada.`,
    },
    camping: {
      q: (n: number): string => `Elige las ${n} cosas que le dirías`, rail: "Cómo salió", hours: (n: number): string => `${n} ${n === 1 ? "hora" : "horas"}`, fixed: "lo pensaron a tiempo", lost: "Horas perdidas del fin de semana",
      start: (n: number): string => n === 1 ? "Una más. Ya se tiene que ir." : "¿Qué puede arruinar el fin de semana? ¿Y qué es solo tu gusto?", good: "Un fin de semana precioso.", why: "Dijiste las dos cosas que podían arruinarlo. Lo demás era tu gusto, y no es tu viaje.", half: "Algo salió mal de todos modos.", almost: "Una de las dos valía la pena. La otra no cambió nada.", none: "Lo habías visto, y hablaste de otra cosa.", taste: "Dijiste lo que tú habrías hecho. Y no era tu viaje.",
    },
    calculator: {
      rule: "¿Qué dijo la profesora?", yes: "Se puede usar", no: "No se puede", q: "¿Cómo haces las cuentas?", trust: "Tecleo, y copio el resultado", check: "Tecleo, y miro si tiene sentido", hand: "A mano", done: "Cuentas terminadas", wrong: "Mal", marks: "Nota", of: (a: number, b: number): string => `${a} de ${b}`, score: (a: number, b: number): string => `${a} de ${b}.`,
      stuck: (n: number): string => `La tecla del 8 se traba, y lo escribe dos veces. Entregaste ${n} disparates sin mirar.`, looked: "«¿7 × 8 = 616? No puede ser.» Lo hiciste otra vez. Ella teclea, y tú piensas.", slow: "Todas bien, pero no te alcanzó el tiempo. Aquí era una ayuda.", own: "Son tuyas. Y si practicas a mano, la próxima vez serán más.", zero: "Cero.", cheat: "No importa cuántas estaban bien. Hoy querían ver qué puedes hacer sin ella.",
    },
    fair: {
      q: "¿Qué haces en tres horas?", job: (x: string, n: number): string => `${x} · ${n} min`, took: "Tu tiempo", min: (a: number, b: number): string => `${a} de ${b} min`, marks: "La nota del jurado", of: (n: number): string => `${n} de 100`, points: (n: number): string => `${n} de 100.`,
      over: (n: number): string => `${n} minutos de más.`, late: (n: number): string => `La hoja decía tres horas: ${n} puntos menos. También querían ver cómo eliges.`, why: "Entra en erupción, se entiende, y dices qué dejaste fuera. No es el más bonito, y es el mejor.",
    },
    catsitter: {
      q: "¿Qué pones en el mensaje?", you: "Tú, desde el aeropuerto", hello: "¡Hola! ¿Me haces un favor?", rail: "Lo que te preguntan", reply: (n: number): string => `tu respuesta llega ${n} horas después`, eats: "El gato come", hours: (n: number): string => `en ${n} horas`, now: "hoy",
      hungry: (n: number): string => `El gato esperó ${n} horas.`, polite: "Era un mensaje muy amable, y con él no se puede hacer nada.", each: (n: number): string => `Cada cosa que falta es una pregunta, y tú vas volando: ${n} horas de ida y vuelta.`, good: "Ya comió, hoy mismo.", why: "Aterrizas, y hay una foto del gato. No tuvo que preguntarte nada.",
    },
    trial: {
      q: "¿Qué acordaste antes?", none: "Nada: ya veremos", rule: (n: number): string => `«Me la quedo si hago ${n} panes por semana»`, look: "¿Qué semana cuentas?", first: "La primera", last: "La última", week: (k: number): string => `Semana ${k}`, loaves: (n: number): string => `${n} ${n === 1 ? "pan" : "panes"}`,
      limbo: "Ahí sigue.", nobody: "Se acabó el mes, y nadie decidió. No la compraste ni la devolviste: dices «ya veremos», y se llena de harina.", keep: (n: number, p: number): string => `${n} panes: te la quedas. $${p}.`, fresh: (n: number): string => `La primera semana todo es nuevo. La última hiciste ${n}.`, back: (n: number): string => `${n} ${n === 1 ? "pan" : "panes"}: la devuelves.`, free: (p: number): string => `Y salió bien: supiste gratis algo que te iba a costar $${p}.`,
    },
    showing: {
      q: (n: number): string => `Tiene ${n} minutos. ¿Qué le muestras, y en qué orden?`, item: (x: string, n: number): string => `${x} · ${n} min`, rail: "Lo que mostraste", saw: "lo vio", shut: "la puerta ya estaba cerrada", start: "Toca lo que va primero.", go: "Todavía te escucha. ¿Qué sigue?",
      good: "Vio su propia alfombra.", more: "Ahora pregunta ella. ¿Qué sigue?", why: "Lo demás no lo llegó a ver, y no le hizo falta. Te pregunta cuándo puedes volver.", bad: (n: number): string => `${n} minutos, y se cerró la puerta.`, next: (x: string): string => `Nunca llegaste a lo único que era suyo: «${x}».`,
    },
    books: {
      q: "¿Cada cuánto se copian?", every: (n: number): string => (n === 0 ? "En el momento" : n === 1 ? "Cada noche" : "Los domingos"), who: "¿Y si no dicen lo mismo?", last: "Gana la ficha que se escribió al final", owner: "El refrigerador manda en los teléfonos, y tu celular en las calles", rail: "La ficha de Ana, el domingo por la noche", phone: "Su teléfono", street: "Su calle", new: "el nuevo dato", old: "el viejo, en las dos", wrong: "Días con algo mal", of: (a: number, b: number): string => `${a} de ${b}`,
      lost: "El teléfono nuevo de Ana desapareció.", whole: "La ficha de tu celular se escribió después, y todavía tenía el teléfono viejo. Al copiarla, se llevó al nuevo por delante. Nadie hizo nada mal.", lucky: "Salió bien, esta vez.", race: "El primer cambio llegó antes de que se escribiera el segundo. Si escriben en el mismo minuto, se pierde otra vez.", late: (n: number): string => `${n} ${n === 1 ? "día" : "días"} con algo mal.`, but: "Y después queda todo bien: nadie pisa a nadie, porque cada dato tiene un solo lugar que manda.", good: "Bien, y desde el primer día.", why: "Es rápido y, sobre todo, no hay dudas: cada dato tiene un solo lugar que manda.",
    },
    kitchen: {
      q: "¿Dónde cocinas?", mine: "En mi cocina: me traen lo que lleva", visit: "En la suya: voy cada vez", leaflet: "En la suya: dejo una hoja, y la siguen", homes: "¿Para cuántas casas?", home: (n: number): string => `${n}`, secret: "Su ingrediente secreto sale de casa", yes: "sí", no: "no", took: "Tus horas para corregir la sal", hours: (n: number): string => `${n} h`, old: "Casas con la receta vieja", of: (a: number, b: number): string => `${a} de ${b}`,
      easy: "Lo más fácil para ti.", door: "Lo corriges una vez, para todas. Pero el secreto salió de casa, y para algunas eso es un no.", safe: "Nada sale de casa.", one: "Para una casa, está bien. Prueba con 20.", tired: (n: number): string => `Y una pizca de sal son ${n} horas de puerta en puerta.`, pull: "Nada sale de casa, y tú tampoco entras.", late: (n: number): string => `Pero ${n} todavía no ${n === 1 ? "miró" : "miraron"} la hoja nueva: cuando te llamen, tienes que preguntar cuál están siguiendo.`, all: "Toman la hoja nueva y la siguen. Tú la escribes una vez.",
    },
    funnel: {
      q: "Hay dinero para un solo cambio. ¿Cuál?", none: "Ninguno: así está hoy", of: (a: number, b: number): string => `${a} de ${b}`, start: (n: number): string => `¡Se apuntaron ${n} personas!`, look: (n: number): string => `Eso dice el cartel de la entrada. Mira la última barra: ${n}.`, lose: (n: number): string => `Sigue perdiendo $${n} al mes.`, still: (n: number): string => `Entra más gente por arriba, y casi toda se va por abajo. Se quedan ${n}.`, gain: (n: number): string => `Ahora vale la pena: $${n} al mes.`, why: "No se apuntó nadie más. Arreglaste el lugar por donde se iba la mayoría.", sum: (a: number, b: number, c: number): string => `(${a} × $${b} − $${c})`,
    },
    bikes: {
      q: "¿Cuánto tiempo explicas?", min: (n: number): string => `${n} minutos`, who: "¿Quién sostiene el asiento?", me: "Solo yo", them: "Quien ya sabe también ayuda", talk: "Hablas tú", mins: (n: number): string => `${n} min`, ride: "Andan por su cuenta", of: (a: number, b: number): string => `${a} de ${b}`,
      one: (n: number): string => `Anda ${n}.`, heard: "Fue una charla muy buena: la cadena, los frenos, el equilibrio. Solo alcanzó el tiempo para que probara una persona.", some: (n: number): string => `Andan ${n}.`, hands: "Mucho mejor. Pero tú eres una sola persona, y cada quien necesita tu mano.", all: (n: number): string => `Todos, y sobran ${n} minutos.`, why: "Enseñaste a una persona. Después hubo dos manos, luego cuatro, luego ocho. Y quien enseña, aprende dos veces.",
    },
    verify: {
      sources: "Las fuentes", answer: "La respuesta", keep: "Dejarla", drop: "Quitarla", quote: (x: string): string => `Cita: «${x}»`, look: "Mira de nuevo.",
      fine: (id: string): string => `${id} existe, la frase está ahí y dice eso.`, "no-source": (id: string): string => `${id} no existe. Esto lo atrapa un programa.`, "no-quote": (id: string): string => `Esa frase no está en ${id}. Esto lo atrapa un programa.`,
      tricky: (id: string): string => `La frase está en ${id}, así que un programa la deja pasar. Pero no dice eso.`,
    },
  },
};

/** Keeps a sum such as "11 − 3 + 9 = 17", or a cost such as "O(n log n)", on one line. */
export const eq = (x: string) => x.replace(/O\([^()]*\)/g, (o) => o.replace(/ /g, "\u00a0")).replace(/(\d) ([+−=]) (?=\d)/g, "$1\u00a0$2\u00a0");
