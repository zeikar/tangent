# Topics

Ideas for the next episode. The topic agent
([tangent-topic](../.claude/agents/tangent-topic.md)) adds them and the human
picks one; a picked idea becomes `episodes/<slug>/topic.md`. Earlier rounds
of candidates are in git history (up to d4a76eb).

Made so far: 001 A4 paper ([episodes/001-a4-paper-ratio](../episodes/001-a4-paper-ratio/topic.md)),
002 the Moon's rotation ([episodes/002-moon-rotation](../episodes/002-moon-rotation/topic.md)),
003 the mirror's left and right ([episodes/003-mirror-left-right](../episodes/003-mirror-left-right/topic.md)),
004 magenta missing from the rainbow ([episodes/004-magenta-rainbow](../episodes/004-magenta-rainbow/topic.md)),
005 Hilbert's hotel ([episodes/005-hilbert-hotel](../episodes/005-hilbert-hotel/topic.md)),
006 82000, zeros and ones in bases 2–5 ([episodes/006-zeros-and-ones](../episodes/006-zeros-and-ones/topic.md)),
007 static electricity ([episodes/007-static-electricity](../episodes/007-static-electricity/topic.md)).

## The human's taste

Summarized from what the human said, with the date.

- **Less formulaic.** The ideas kept coming out formulaic, and the human
  wants to give the agent more freedom (2026-09-26), after several rounds
  of mostly "why does everyday X do Y" candidates.
- **Not only everyday phenomena.** The ideas were all real-world phenomena,
  and they don't have to be: bring more from math, science, and
  engineering (2026-09-26). Pure math, any science, and engineering are
  all fine.
- **Common is fine; dull isn't.** A4 itself is very common, so common
  topics can go up too (2026-09-26). Most Shorts viewers come from the
  feed and haven't seen the existing explanations. The topics below were
  rejected because the human already knew them and wasn't drawn to them,
  not for being common.
- **Quantum physics appeals.** The human is into quantum physics too
  (2026-09-26), and suggested why a magnet is a magnet.
- **The picture is the explanation** (2026-09-26): an animation the viewer
  watches happen, not a diagram illustrating the narration.
- **The picture comes first; Korean coverage doesn't count.** Explaining
  with a picture is the first priority, and whether a topic was already
  told in Korean can be dropped as a criterion, since A4 paper was a common
  topic too (2026-09-27). Richer visuals (textures, characters,
  animation) may come later; for now, early in the channel and the repo,
  pictures drawn in code.

- **Numberphile topics are welcome** (2026-10-10). The human found 006
  there and wants more like it, sequences especially. Take the topic, not
  the telling: research from primary sources, our own picture and script,
  and no reuse of a video's examples, images, or wording.

## Shown, not picked

The human has seen these; they weren't turned down one by one. Names only;
the notes are in `git show d4a76eb:docs/topics.md`.

- 2026-09-26, everyday phenomena: propellers bent on a phone camera, wire
  rope, a wobbly table, mains hum dating a recording, excavator push vs.
  pull, QR codes with the middle covered, frozen rice icy inside, selfie
  noses, escalator standing, phones dying in the cold, kettles loudest
  before boiling, the figure-8 compass wave, no wind behind a fan, CSAT
  grade 1 as the top 4%.
- 2026-09-26, quantum and physics: why a magnet is a magnet (no honest 2D
  picture of exchange found; "Pauli lines spins up" is false in general), a
  third polarizer, the Sun's core too cold for fusion, gold's color, glass
  hard yet transparent, glow-in-the-dark stickers.
- 2026-09-26, picture-first: the cusp at the bottom of a mug, phantom
  traffic jams, flocks turning as one, wheels spinning backward on video,
  moiré on photographed screens, coffee-ring stains, toast landing butter
  side down, zebra stripes and leopard spots (Turing patterns).
- 2026-09-26, beyond everyday: straight lines that make a circle (Tusi
  couple), random dots drawing a triangle (chaos game), the fastest slide
  (brachistochrone), prime spirals, Brownian motion, Chladni figures,
  Kapitza's upside-down pendulum, snowflake branches, a 50:1 gear in one
  ring (strain wave), the hanging chain as an arch (catenary), a rotating
  field from three coils, drilling a square hole (Reuleaux).
- 2026-09-27, the freer brief's first round (notes in `git show
  0d2b0b1:docs/topics.md`): a cube through a cube, Penney's game, the
  spring paradox, the atom that should collapse, delayed neutrons in a
  reactor, always twelve pentagons, Janus and Epimetheus swapping orbits,
  the bomb tester, Riemann rearrangement. The human picked their own idea
  instead, the Moon's rotation.
- 2026-09-28, the human's own list; 003 took the mirror, 004 magenta, and
  005 Hilbert's hotel, and the rest are still open (one-line notes in 005's
  topic.md): why eclipses don't happen every month, graphite vs. diamond
  colors, touch and Pauli exclusion.
- 2026-10-05, the human's idea, lined up after 005: real numbers vs.
  integers, both infinite but different sizes (Cantor's diagonal; notes in
  005's topic.md). Passed over on 2026-12-26 as not interesting, for
  static electricity (007), the human's own idea.
- 2026-10-10, the human's idea while making 006, with a first draft from
  another chatbot (not kept; the pipeline writes its own): 1/3 never ends
  in base 10 but is 0.4 in base 12. The honest insight is that the
  infinity moves rather than vanishes: a fraction ends in base b exactly
  when its denominator's prime factors divide b, so in base 12 it is 1/5
  that never ends (0.2497 2497…). Picture: a ruler cut in tenths, where
  1/3 falls between ticks at every zoom, beside one cut in twelfths, where
  it lands on the 4th tick. The draft's ending, π = 10 in base π, is a
  separate and shakier idea (a non-integer base: digits 0–3, expansions
  not unique, and 4 becomes 10.2201…), so it stays out of this one. Pairs
  with 006 as a bases episode, the second in the `정수론` playlist 006 opens.
  Passed over with Cantor's diagonal on 2026-12-26.
- Set aside earlier as already told in Korean, which no longer counts
  against an idea (2026-09-27): the lunar birthday cycle, 11,172 Hangul
  syllables, curved platform gaps, the West Sea's tides, bus bunching,
  round spring wire, tensegrity, Ackermann steering, spaghetti breaking in
  three, why the sky isn't purple, a knife slicing vs. pressing, fusion
  stopping at iron, LED color, liquid mercury, no green stars, remote light
  on a phone camera, the Curie point demo.

## Rejected

- 2026-09-26: stories everyone knows (the human knew them) that also felt
  common; later clarified as dull rather than common.
  - Guessing one in a million with twenty questions (binary search, 2^20)
  - Why steel bridges are full of triangles (truss rigidity)
  - The birthday paradox (23 people, 253 pairs)
  - Why honeycombs are hexagonal (tiling the plane, minimal perimeter)
