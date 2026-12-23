# Look: a metro network (spec, 2026-12)

levelup is a network you travel: 16 topics are lines, every concept is a numbered station, the study
path is your route and one yellow mark says where you are. It replaces the field journal (2026-11).
The metaphor is **visual only**: the words stay plain ("concept", "module", "your next step"), the four
places and the one next step stay as in `docs/specs/simplify.md`.

## Rules
1. **A topic is a line.** Each has a colour and a 2–3 letter code (`src/lib/lines.ts`; colours in
   `globals.css` under `[data-line="<topic id>"]`). Put `data-line` on an element and everything inside
   uses that colour: `--line` (the plate), `--line-ink` (what is printed on it), `--line-text` (the
   colour as text). `tests/lines.test.ts` holds them all to WCAG AA in both themes. A code never stands
   alone: the topic's name is next to it or read out by its link.
2. **A concept is a station.** Its number is its place in the topic. `Station` (ring with code and
   number) and `Bullet` (the code plate), in `src/components/Station.tsx`, are the only two marks.
3. **Yellow (`--here`) means "you are here, go this way".** The station you are at, the arrow of the one
   main button (`src/components/Go.tsx`), your activity. Never a decoration, never a topic's colour.
4. **Signs.** The header and the tab bar are black overhead signs in both themes; the place you are in is
   a white plate. The next step is a sign in its line's colour (`.sign[data-line]`); without a line, a
   black one (`.sign`, `.sign-card`). One sign per screen.
5. **Lists are rides.** Things that have an order (the path, a module, key points, an interview loop, a
   topic's concepts) are stops on a line (`.ride`); things without an order are grouped rows or plates.
   A filled stop is done, a ring is ahead, yellow is next.
6. **One family.** Sofia Sans (drawn for the city of Sofia, OFL, self-hosted) for everything you read;
   the system's monospace for code. Inter stays only inside the diagrams, which were measured with it.
   Sentence case, no letter-spaced capitals, nothing you read under 14 px.
7. **Enamel, not glass.** Flat plates with small corners (`--r-*`: 4, 6, 10, 14 px), one hairline, no
   gradients, glows, or lifted shadows. Icons are drawn SVG; no stock illustrations, and no
   emoji outside the diagrams, where a small sticker names each kind of box.
8. **Motion only where something changes** (a lab's mechanism, a stop that fills), and none with
   `prefers-reduced-motion`.

## The two maps
- **Your route** (`src/components/RouteMap.tsx`, geometry in `src/lib/route-map.ts`): one stop per module,
  a level up per phase. On Inicio.
- **The network** (`/graph`, `src/components/Network.tsx`, geometry in `src/lib/network.ts`): the lines are
  drawn by hand, always at 0°, 45° or 90°. **Every change is real**: two concepts related in the content,
  at the point where their lines cross (`tests/network.test.ts` checks it, and that no two stations
  touch). Adding or reordering concepts can break a change: the test names it; move the change or the
  line. A new topic needs a code, a colour and a route.

## Kept from before
- **A way back.** Every screen below the four tabs opens with "‹ Parent" (`Back` in
  `src/components/Bits.tsx`).
- **Long lists fold**, like the path's modules: coding patterns, a role's skills.
- **A sticky bar stays small.** On phones the filter's chip groups are single rows you swipe; a wide
  diagram shows a shadow on its cut edge.
- **One question first.** With no target role, Inicio asks for it before anything else: the role, then
  the level, one tap each (`src/components/RoleAsk.tsx`). "Not sure yet" is an answer (`fg.ask.v1`).
  `<html data-target>`, set before paint, keeps the question from flashing.
- Contrast AA in both themes, phones first (390 px), touch targets ≥ 44 px, nothing scrolls sideways at
  320 px except diagrams and the network, which say so.

## Brand files
`src/app/icon.svg` is the mark (a line that climbs two steps and ends in a station, on the yellow plate).
`node tools/make-og.mjs`, after a build, redraws `public/og.png` and the app icons from it and from the
real network.
