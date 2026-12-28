# Story: Recado (spec, 2026-12)

The 31 modules are 31 episodes of one story. Vera has a bakery, Leo builds an app in a weekend so that
neighbors can do each other favors, and a yellow pigeon called Pío answers the chat. The app is called
**Recado**. It grows from a street to a city to a country, and every problem it meets is the problem the
next module teaches. The reader is the new person on the team.

Why: a concept is easier to want when somebody needs it. The scene gives the need, the lesson gives the
idea, the letter shows what changed.

## The shape of an episode
1. **Opening scene** (4–7 lines): something breaks or is about to. It never teaches and never names the
   concept before the lesson does.
2. **Your guess**: one question, two options, both reasonable. Each gets an answer from someone in the
   scene. It is not graded and earns no XP: it is there so you walk in with a question.
3. **The module**, as always.
4. **The letter** (4–7 lines) arrives when every concept of the module is studied: how it turned out, what
   it cost, and a thread that leads to the next episode. With it, the module's **stamp** and, on some
   episodes, something new for Pío to wear.

A letter that has not arrived can still be opened: it is a treat, not a lock. Nothing in the story ever
blocks a concept, and "Show the story" in the album turns it off (Inicio and Aprender go straight to the
concepts; the stamps stay).

## Rules for the text
- Written for a phone: one line per tap, 30 words at most, a hook of 18. Plain words, both languages
  authored (Spanish neutral LatAm). Humour comes from the people, never at the expense of someone.
- Recado, its people and its numbers are invented and `/story` says so. A line never states a fact about
  the real world: those live in the concepts, with sources.
- What each person cares about stays the same in every episode. Vera: the neighbors and the queue. Leo: it
  works on his machine. Doña Elsa: uses it more than anyone and says what is wrong. Tomás: the street,
  not the map. Rita: the staff engineer; teaches by asking. Bruno: what it costs per errand. Amara: show me
  the data. Nadia: the servers, at three in the morning. Pío: always sure, not always right.
- `you` speaks rarely; the reader's own voice is the guess.

## Where it lives
- `content/series.json`: company, cast, a season per phase, an episode per module (same id, same order).
  `validateSeries` (`tools/content-lib.mjs`) is the contract; the gate runs it.
- Drawings: `tools/art-lib.mjs` draws faces (4 moods), Pío with his gear, 8 places, 31 stamps, the group
  picture and the mark; `npm run art` writes them to `public/art` (committed; the gate fails if stale).
  A new person needs a face there, a plate colour in `series.module.css` and a line above.
- Screens: `src/components/series/` — `Scene` (the player), `Episode`, `Album`, `Note` (the hook on Inicio,
  Aprender and a module's first concept; the letter at a concept's end). Routes `/story` and
  `/story/<module>`, under Aprender.
- State: `fg.series.v1` (`src/lib/series.ts`): scenes seen, guesses, `off`. Local only. Whether an episode
  is open, closed or next is **derived** from what you have studied, so stamps sync with it.

## On the screens
- **Inicio**: when the next concept opens a module, the button leads to its episode; then to the concepts.
  Someone from the story says why it matters. Under the sign, the album: this season's stamps and Pío.
- **Aprender**: the module's stamp is its stop on the line; an open module starts with its episode.
- **Concept page**: the module's stamp on the sign; the first concept opens with the hook, and the last one
  studied brings the letter.
- **Perfil**: the album, with how many stamps you have.
- Motion: lines and people come in, the postmark lands. None with `prefers-reduced-motion`.
