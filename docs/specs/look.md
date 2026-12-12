# Look: a field journal, sibling of CloudForge (spec, 2026-11)

levelup and CloudForge (architecture.skillrealm.dev) are the same family: a study journal, not a
generic dashboard. The reference is CloudForge's live home page and `frontend/src/styles/identity.css`.

## Rules
1. **Type.** Fraunces (warm serif, self-hosted, OFL) for titles, big numbers and the brand;
   Inter for everything you read or tap. One italic accent per hero ("*un concepto a la vez.*").
2. **Paper and spruce.** Light: warm paper with a faint grain, ink text, deep spruce as the brand
   and accent (links, active tab, progress). Dark: a spruce night, not a neutral grey.
3. **Gold means "go".** The one primary action on a screen is a gold, tactile button with dark
   ink. Gold is also the colour of reward (XP, streak). Nothing else is gold.
4. **The next step lives in a dark card.** Hoy, Ruta and Práctica show their next step in the same
   dark spruce card with a gold button; everything else sits on light paper cards.
5. **Made, not generated.** No emoji as UI icons (icons are drawn SVG; Fluent illustrations stay
   only as concept art), no gradient-for-its-own-sake, no glass. Tactile edges (a 2 px bottom
   shadow) instead of floating blur shadows. Motion only where something changes.
6. **The trail.** Progress through the three phases is drawn as a small illustrated map (three
   islands on a dotted trail, a marker where you are), echoing CloudForge's world map.

Everything else (four places, one next step, phones first, contrast AA in both themes) is
unchanged from `docs/specs/simplify.md`.

**Status:** approved by two independent design reviewers (round 4, 2026-11-29), after three rounds of
changes: diagrams re-rendered in Inter and the palette, four radius tokens, one "go" button
(`src/components/Go.tsx`), grouped lists, drawn icons only, a lifted next-step card in dark mode.
Secondary pages (library, topics, labs, map, graph, cheatsheet, questions, numbers, plan, mocks,
design round, stories, coding, Pro, 404) joined the system in a second audit, also approved by both
reviewers (round S3, 2026-11-30): grouped lists, one centred 880 px column for narrow pages and 1180 px
for wide canvases, neutral badges, drawn icons only, and a 404 that keeps the header and the hero.

**Simplicity pass (2026-12-11).** Same identity, less on screen. Three rules were added and are kept
by `tests/e2e/smoke.spec.ts`:
1. **A way back.** Every screen below the four tabs opens with "‹ Parent" (`Back` in
   `src/components/Bits.tsx`): tools go back to Library, Library/Plan/Roles/Pro to Profile, Gym, Coding
   and Mocks to Practice, design round and stories to Mocks.
2. **Long lists fold.** A list of lists is rows you open, like the path's modules: coding patterns
   (the index went from ~16,500 px to ~2,800 px on a phone) and a role's skills.
3. **A sticky bar stays small.** On phones the filter's chip groups are single rows you swipe
   (it covered two thirds of the screen when wrapped); a wide diagram shows a shadow on its cut edge.
4. **One question first.** With no target role, Inicio asks for it before anything else: the role,
   then the level, one tap each (`src/components/RoleAsk.tsx`, in the dark card because it is the next
   step; the choices are equals, so none is gold). "Not sure yet" is an answer (`fg.ask.v1`) and the
   question stays one tap away below the mission. With a target, the hero opens with it (a pill that
   links to the role). `<html data-target>`, set before paint, keeps the question from flashing.
