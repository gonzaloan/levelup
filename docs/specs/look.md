# Look: the post (spec, 2026-12)

levelup looks like a neighborhood post office: airmail paper, navy ink, stamps, a yellow pigeon. It comes
from the story (`docs/specs/story.md`): Recado carries things from door to door. It keeps the metro
network's bones (2026-12, first version): a topic is a delivery line with its colour, a concept a numbered
stop. The metaphor is **visual only**: the words stay plain ("concept", "module", "your next step"), the
four places and the one next step stay as in `docs/specs/simplify.md`.

## Rules
1. **A topic is a line.** Each has a colour and a 2–3 letter code (`src/lib/lines.ts`; colours in
   `globals.css` under `[data-line="<topic id>"]`). Put `data-line` on an element and everything inside
   uses that colour: `--line` (the plate), `--line-ink` (what is printed on it), `--line-text` (the
   colour as text). `tests/lines.test.ts` holds them all to WCAG AA in both themes. A code never stands
   alone: the topic's name is next to it or read out by its link.
2. **A concept is a stop.** Its number is its place in the topic. `Station` (ring with code and number)
   and `Bullet` (the code plate), in `src/components/Station.tsx`, are its two marks.
3. **A module is a stamp**, in its line's colour (`Stamp` in `src/components/series/Art.tsx`): washed out
   ahead, whole when you are there, postmarked when it is yours.
4. **Yellow (`--here`) is Pío's and means "this way".** The main button, the stop you are at, your
   activity. Never a decoration, never a topic's colour.
5. **Signs.** The header and the tab bar are navy in both themes; the place you are in is a white plate.
   The next step is a sign in its line's colour (`.sign[data-line]`); without a line, a navy one. One
   sign per screen. The big ones close with the red, white and blue edge of an airmail envelope
   (`--airmail`): only signs and letters wear it.
6. **Lists are rides.** Things that have an order (the path, a module, key points, an interview loop, a
   topic's concepts) are stops on a line (`.ride`); things without an order are grouped rows or plates.
   A filled stop is done, a ring is ahead, yellow is next.
7. **Two voices.** Anybody (variable width, OFL, self-hosted in `src/app/fonts`) letters titles, names and
   big numbers: heavy, a little narrow (90%). Sofia Sans is everything you read; the system's monospace is
   code. Inter stays only inside the diagrams, which were measured with it. Sentence case, no
   letter-spaced capitals, nothing you read under 14 px.
8. **Things you press look pressable.** Buttons have a 3 px edge and go down when pressed; corners are
   round (`--r-*`: 6, 11, 16, 22 px). Everything else is flat: no gradients, glows or glass.
9. **Drawings are ours.** Faces, places and stamps come from `tools/art-lib.mjs`, one hand and one palette.
   No stock illustrations, no generated pictures, and no emoji outside the diagrams, where a small
   sticker names each kind of box. Lessons stay about their own everyday case: the story frames them.
10. **Motion only where something changes** (a lab's mechanism, a line someone says, a postmark), and none
    with `prefers-reduced-motion`.

## The network
`/graph` (`src/components/Network.tsx`, geometry in `src/lib/network.ts`): the lines are drawn by hand,
always at 0°, 45° or 90°. **Every change is real**: two concepts related in the content, at the point where
their lines cross (`tests/network.test.ts` checks it, and that no two stations touch). Adding or
reordering concepts can break a change: the test names it; move the change or the line. A new topic needs
a code, a colour and a route.

## Kept from before
- **A way back.** Every screen below the four tabs opens with "‹ Parent" (`Back` in
  `src/components/Bits.tsx`).
- **Long lists fold**, like the path's modules: coding patterns, a role's skills.
- **A sticky bar stays small.** On phones the filter's chip groups are single rows you swipe; a wide
  diagram shows a shadow on its cut edge. The one exception is a scene's stage, which stays in sight while
  the talk grows (not on short screens).
- **One question first.** With no target role, Inicio asks for it before anything else: the role, then
  the level, one tap each (`src/components/RoleAsk.tsx`). "Not sure yet" is an answer (`fg.ask.v1`).
  `<html data-target>`, set before paint, keeps the question from flashing.
- Contrast AA in both themes, phones first (390 px), touch targets ≥ 44 px, nothing scrolls sideways at
  320 px except diagrams and the network, which say so.

## Brand files
The mark is Pío's head on a blue plate (`markSvg` in `tools/art-lib.mjs`); `src/app/icon.svg` is a copy of
`public/art/mark.svg` (a test holds them equal). `node tools/make-og.mjs` redraws `public/og.png` and the
app icons from it and from the group picture.
