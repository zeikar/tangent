# Review · 007-static-electricity

## Round 8 · 2026-12-27

**Verdict: ship.** The polish holds and nothing new has to be fixed. One optional
point (r8#1).

Short round on render `8b87199b…` (commit 3585d15): only the changed ranges,
f0–137 and f936–992, frame by frame where things move. Evidence is in
`review/r8/`.

- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. The warns are the two
  accepted in round 7.
- **Audio:** identical to round 7, sample for sample.

### Optional

#### 1. B2: the second footprint touches the shoe

The second print ends 2–4 px behind the near shoe's sole. In round 7 that gap was
about 30 px, and the gap between the two prints is about 75 px. At 270 px wide
the print and the shoe run together, so it reads a little like part of the shoe.
The first print is clear, so the trail still leads to the feet. Moving both
prints about 40 px left would put the first one outside x 140, so the fix is
closer spacing: move only the second one, by 25–30 px.
(`b2-prints-shoe.png`, `phone-270.png` f112 and f137)

### Checked and fine

- **r7#1: fixed.** The mouth is open from f936, two frames into the spark, and grows
  into the recoil. (`b9-mouth.png`)
- **B1 zap:** the near shoe does not move a pixel from f30 to f62. Knees and arms
  bend over it without a break.
- **Camera f64–91:** smooth, no jump at the caption change. (`b1-b2-sheet.png`)
- **Face:** the turn takes f89–92 with a blink in the middle, then one clean
  three-quarter face with two eyes, a nose and a small flat mouth. It reads at
  270 px. (`b2-head-turn.png`)
- **Footprints as steps:** heel and sole are told apart and point to the door. They
  appear at f97 and f109, as before.
- **Frame 0:** spark, finger, knob and startled face read at full size and at
  270 px. It works as the thumbnail.
- **Captions:** text and cues unchanged, 29 of 29 in the zone on one line. The
  check now says "−3–0 frames". In the changed ranges the captions swap exactly on
  their cues (f70, f934), the same frames as in round 7.
- **Outside the ranges:** the frames I compared with round 7 differ only by
  scattered encoder noise.

### What the instructions should have said

- Nothing new.

## Round 7 · 2026-12-27

**Verdict: ship.** Nothing has to change before upload. The last beat now says
"it hurt less", and the words still land on their pictures without the pulses.
One optional point (r7#1).

Checked on render `48cd6335…`: 41.73 s, 1252 frames, uncommitted on top of
10a4172. The drawing and the quality of the animation are the other reviewer's.

- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. Both warns are accepted
  below.
- **Audio:** identical to round 6, sample for sample.

Evidence is in `review/r7/`. Every tile is labeled with its frame number.

### Must fix

None.

### Optional

#### 1. B9: the child still smiles while the spark runs

The spark starts at f934 and the child reacts from f949. For those 15 frames the
finger is in the spark and the mouth keeps its small smile. In round 6 the mouth
was already open there. An open mouth from f934 would make the smaller shock
read a little sooner. The recoil itself reads, so this is not a must.
(`b9-shock-r7-r6.png`, frames 936–949)

### Round 6's points

- **r6#1, B11 face: fixed.** The ">" eye is gone from the beat. The child looks at
  the knob with an open eye and a small flat mouth. The key meets the knob at
  f1214–1216, just before "덜" (f1218). The mouth lifts from f1220 and the full
  smile is there at f1222, one frame before "아파요". Nothing recoils on the touch.
  (`b11-face-touch.png`)
- **r6#2, B2 hand: fixed.** The hand shakes around f64–78 and hangs by f90. The
  prints (f97, f109) have the picture to themselves. (`b1-b2-sheet.png`)
- **r6#3, B10 cut: fixed where it showed.** The key points the same way on both
  sides of f1023/f1024. The fingers still go from closed to open and close again
  by f1036. I would leave that, since the closing is what "꼭 쥐고" shows.
  (`b10-cut.png`)

### What the lead asked about

- **"It hurt less":** yes. B9 has a startled face and a pull back, B11 a smile with
  the key resting on the knob. It holds at 270 px too. (`phone-270.png`)
- **Words without the pulses:** each one still has its picture.
  - "넘어간 전하가": five grains sit in the sole over five empty places.
  - "쌓여요": four − on the body, four + behind.
  - "건조한 겨울엔": the water goes and two of each stay.
  - "몸에 남아요": the child walks on with the −, and two more arrive.
- **B9 as a shock:** yes, milder. The blue edge light (f949–952), the hand opening
  and pulling away, the round mouth and the lean back all follow the spark.
- **Counts:** right in every shot and across cuts.
  - B5 three and three, B6 six and six.
  - B7 one to four on the lifts, all whole on screen in the closer framing.
  - B8 four to two on the damp rug, two and two on the dry one, then back to
    four −, ending on three + as before.
  - B9 and B10 four, B11 four and then four in each row, all eight on the knobs.
- **Trembling:** none in the calm stretches I tracked. The one lively spot is the
  charges pressing at the fingertip (f1146–1178), unchanged from round 6.
- **Captions:** 29 of 29 on time, one line, in the zone, text unchanged.
- **Frame 0:** the spark, the finger, the knob and the startled face all read at
  full size and at 270 px. The caption is there from the first frame.

### Also checked and fine

- **Warn `cues`:** B2's prints 18 frames and B6's slide 20 frames after their
  words. Same as before, accepted.
- **Warn `seen`:** the first + leaving at the left in B8, and the charges that
  fade after landing on the knob in B9. The rightmost reaches x 959, fully
  visible.
- **End frames:** all eleven match the storyboard, including B2's and B9's new
  descriptions.
- **Facts:** `verify.py` passes.
- **Levels:** −14.2 LUFS, true peak −1.2 dBTP.

### What the instructions should have said

- When a round changes the acting, compare the face with the line being spoken,
  frame by frame. The render check cannot see a wrong face.

## Round 6 · 2026-12-27

**Verdict: fix then ship.** One thing should change before upload: at "훨씬 덜
아파요" the child wears the face that meant pain in B9, for most of the line
(r6#1). Everything else holds: the beats say what the words say, the counts are
right, and nothing trembles. Two optional points follow.

Checked on render `5bbfba65…`: 41.73 s, 1252 frames, uncommitted on top of
c613cd7. The drawing and the quality of the animation are the other reviewer's.

- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. Both warns are accepted
  below.
- **Audio:** identical to round 5, sample for sample.

Evidence is in `review/r6/`. Every tile is labeled with its frame number.

### Must fix

#### 1. B11: a hurt face on "훨씬 덜 아파요"

The last shot opens at f1205 with the eye squeezed to ">" and a round open mouth.
That is the face of B9's shock (f952–957). It stays until f1226, through "훨씬",
"덜" and the start of "아파요". (`wince-b9-b11.png`)

| | Face ">" on screen | What is said |
|---|---|---|
| B9, bare finger | 6 frames | "튀어요" |
| B11, key | 22 frames | "훨씬 덜 아…" |

- **Why it matters:** the shot before ends with the charges landing on both knobs.
  Cutting from there to a wince reads as "and it hurt". The key is still about
  30 px short of the knob, but at phone size that gap is hard to see.
- **The relief comes late:** the key touches at f1226, the smile starts at f1232,
  and the word ends at f1234. So the smile only plays after the claim.
- **The order is right:** no relief before the touch, and no flinch on it. Only
  the face and the timing work against the words.
- **What would fix it:** brace without the pain face, for example one eye open on
  the key and the lips pressed. Then move the touch to "덜" (f1218), so that the
  smile is there by "아파요" (f1223). If only one is done, change the face. No
  script change is needed.

This is my reading as a viewer, not a measurement. The frame counts are measured.

### Optional

#### 2. B2: the shaking hand pulls against the footprints

While "걸어왔으니까요" is said and the prints appear (f97, f109), the raised hand
shakes five times, about once every 8 frames, until about f117. It is on the
door side, the prints are on the other, and it is the fastest thing in the
picture. The look back at the prints still makes the point, so this is not a
must. Letting the shake die by about f97 would leave the beat to the prints.
(`b2-hand-f82-125.png`)

#### 3. B10: the hand changes at the cut

At f1023 the key stands up in a closed fist by the face. At f1024 it lies flat in
an open hand at the knob, and then the fist closes. Round 2's r2#4 was the same
jump, fixed then. "꼭 쥐고" still reads, because the closing is shown in full.
(`b10-cut-f1019-1040.png`)

### What the lead asked about

- **Words and picture:** every beat's picture lands on its words. The first
  footprint shows at f97 and the second at f109, as "걸어왔으니까요" ends. The
  child looks round just before (f90–98), so the look leads to them.
- **Counts:** right in every shot and across cuts.
  - B5 three and three, B6 six and six.
  - B7 goes one, two, three, four on the lifts: four + on the rug and four − on the
    body, all whole on screen from f624 to the cut.
  - B8 goes from four to two on the damp rug, two and two on the dry one, then
    back to four −. Its first + leaves at the left (f819–830), so the beat ends
    on three + and four −, as the storyboard says.
  - B9 has four − at every step to the fingertip, and four on the knob. B10 has
    four, on the body and on the hand. B11 has four, then four in each row.
- **Acting:** apart from r6#1 and r6#2 it helps. In B1 the tension grows until
  the shock on "찌릿". In B9 the hand shies back before it goes on, and the shock
  follows the spark.
- **The comparison's last seven frames: enough.** All eight − are on the knobs at
  full size from about f1198, seven frames before the cut. That is too short for
  a first count, but the same fours stand still for a second just before
  (f1146–1178) in the same picture. Here they only confirm it.
- **270 px with the smaller child:** face, hands, spark, signs and captions read.
  The ">" and the smile read too. The four − in B9's fingertip are only a blue
  cluster, as before; B11's upper row shows the same thing large.
  (`phone-270px.png`)
- **Frame 0 as the thumbnail: works.** The shocked face, the spark and the red
  door still read at 120 px wide. The face is smaller than in round 5, but the
  pose is stronger. One detail: the near shoe's sole is lost in the dark, so the
  shoe looks cut off at full size. (`frame0-r5-r6.png`)
- **Captions:** all 29 have the same text and timing as in round 5, on one line,
  on near-black.
- **Trembling: none.** I followed edges through 24 calm stretches. What goes back
  and forth is meant to, like the − jostling in B11's fingertip, or is a jump
  of under 2 px on a shallow edge during a slow move. The specks behind the neck (r4#2)
  have not come back.

### check-render's warns

- **`cues`:** accepted, the same two as before, B2's prints and B6's slide.
- **`seen`, walk signs:** accepted. B7's first + crosses the safe line after 12
  frames, but stays whole on screen to the end. B8's first + is one of two that
  were there from the start of the shot.
- **`seen`, B9's signs:** accepted. The right-hand pair on the knob sits up to
  19 px past x 940, fully visible, and drains into the door after f958.

### Checked and fine

- **End frames:** all eleven match the storyboard.
- **Spark:** it still jumps before contact in B1, B9 and B11, between finger or key
  and knob.
- **Facts:** `python3 verify.py` passes, and nothing new is claimed.
- **Sound:** −14.2 LUFS, true peak −1.2 dBTP, A/V 0 ms.

### What the instructions should have said

- When a face or pose comes back, check what it meant the first time. A drawing
  used once for pain says pain again, whatever the storyboard calls it.

## Round 5 · 2026-12-27

**Verdict: ship.** r4#1 to r4#3 are fixed, both drawing leftovers are gone, and I
found nothing new. No open issues.

Short round: only the changed ranges, on render `48dcb0b3…`. Production rendered
again while I was checking, so the file is now `37bbaf8f…`. All 1252 decoded
frames and the audio are identical in the two files, so this verdict covers both.
The changes were still uncommitted on top of d5505aa.

- **r4#1, the smile: fixed.** The eyes stay open while the key moves in. It
  touches at f1226–1227, the smile starts to widen at f1228, and the eyes are shut
  from f1229. The head moves smoothly through it.
  (`review/r5/b11-smile-f1218-1235.png`)
- **r4#2, specks behind the neck: fixed.** The bright line (f36–40), its faint
  twin in B9 (f952) and the orange speck (f80) are gone.
  (`review/r5/neck-knob-r4-r5.png`)
- **r4#3, the knob: fixed.** It is whole and lit past the door's edge in B1, B9,
  B10 and B11, with and without the spark. (`review/r5/neck-knob-r4-r5.png`)
- **Shoe under the bent sole: fixed.** The upper no longer shows below the sole
  at any push-off in B7 or B8. (`review/r5/shoe-r4-r5.png`)
- **Everything else:** I compared all frames with round 4's. Outside these places
  there are only scattered compression differences of a few pixels.
- **Audio and captions:** the audio matches round 4's (compared at 16 kHz mono).
  In `cues.json` only the smile's cue moved, from f1218 to f1223. All 29 captions
  still appear on their cue.
- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip in production's run on the
  current file. The warns are the two accepted in round 4. My own run gave the
  same results except for a freshness fail, because the studio code was being
  edited during it.

### What the instructions should have said

- Hand over a render for QA only when nobody is still editing or rendering it.

## Round 4 · 2026-12-27

**Verdict: ship.** Nothing I checked has to be fixed before upload. With the new
arm the story reads as before or better, every count is right, and nothing
trembles. Three nits follow; none is worth a render of its own. The drawing
itself (the hands, the grip, the door) is another reviewer's.

Checked on the new render (sha256 `393c6121…`): 41.73 s, 1252 frames. Its changes
were still uncommitted on top of 94df05d when I checked it.

- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. Both warns are accepted
  below.
- **Audio:** identical to round 3, sample for sample.
- **Round 3's nits:** r3#1 remains (now r4#1). r3#2, the sliver behind the
  collar, is gone. r3#3, the wavy sleeve edge, is still faintly there on the new
  arm.

Evidence is in `review/r4/`. Every tile is labeled with its frame number.

### What the lead asked about

- **B9, charges through the body: yes, it reads.** The four − start on the head,
  the near arm and the chest. They come down the front of the sweater, slip into
  the far sleeve at the chest's edge and run along the hand to the fingertip.
  They shrink on the way, and there are four at every step I looked at. The
  fingertip and the gap in front of it stay clear until the spark at f934.
  (`b9-charges-f888-935.png`, `b9-arm-f898-933.png`)
- **Story:** the spark still jumps before contact in B1, B9 and B11, and both of
  its ends stay on the finger or key and on the knob. In B1 and B9 the hand opens
  only after the spark has gone. In B10 the key lies in an open hand on both
  sides of the cut, then the fist closes. (`spark-ends.png`, `b10-f980-1081.png`)
- **Counts:** all right, across cuts too.
  - B5 three and three, B6 six and six.
  - B7 builds to four −. B8 goes from four to two on the damp rug, stays at two
    on the dry one, then builds back to four on the walk.
  - B9 and B10 have four −, and B11 has four in each row, onto each knob.
- **Timing:** captions land on their cues, and each beat's first change is within
  3 frames of its first word.
- **270 px:** face, hands, key, spark, signs and captions all read. The smallest
  things are the four − jammed in B9's fingertip and those on the key's blade.
  They read as a cluster rather than as a number, as before. (`phone-270px.png`)
- **Captions over the lighter close-up door: fine.** The picture ends at y 1242
  in the close-up and y 1264 in the comparison. The captions start at y 1362, on
  near-black (gray 11 at most around them).
- **Shimmer: none.** I followed edges frame by frame through 23 calm stretches,
  as in round 3. The collar moves back and forth by 0.7 px at most, once. The new
  arm, hand, key and knob show only single jumps of up to about 2 px while a move
  settles. None repeats by more than half a pixel, apart from the four − in B11's
  fingertip, which are meant to jostle.

### Optional nits

#### 1. B11: the eyes shut before the key touches (r3#1)

The relief shot opens with open eyes for one frame (f1218). From f1219 they are
shut, but the key reaches the knob only around f1226–1228, about a quarter second
later. Starting the smile when the key arrives would fix both.
(`b11-relief-f1218-1251.png`)

#### 2. B1: a bright speck behind the neck

As the child starts back, a thin bright line about 15 px long flashes in the dark
behind the hair and goes again (f36–40, near x 150, y 655). It looks like a scrap
of the hair's lit rim. It is there for five frames and hard to see at phone size.
Keeping the rim out of the dark part would remove it. (`nits.png`)

#### 3. B1, B9, B10, B11: the knob's left edge fades past the door

In the hook framing the knob sticks out about 6 px past the door's edge. That
strip is drawn gray and dim, so the knob looks cut off along the door. The wide
shots and close-ups are fine, and round 3's render had it too. Drawing the whole
knob in front of the dark would fix it. (`nits.png`)

### check-render's warns

- **`cues`:** accepted as before.
  - B2's first footprint shows at f97, as in round 3, when its spot is in view.
    The second lands at f109, right at the end of "걸어왔으니까요".
  - B6's slide waits for the shoe to land.
- **`seen`, walk signs:** accepted. The first two + go off as the camera follows
  the child. The third now crosses the safe line after 19 frames, but it stays
  whole on screen to the end of the beat.
- **`seen`, B9's signs (new):** accepted. These are the − on the knob after the
  spark. The right-hand pair sits up to 17 px past x 940, then all four drain
  into the door (f958–975). They are fully visible, and by then the spark has
  told the story.

### Checked and fine

- **End frames:** all eleven match the storyboard, including B1's open hand clear
  of the chest, B2's bowed head with both arms down, and B11's far arm with a fist
  round the key.
- **Walk, every frame** (`b7-walk-f573-636.png`): the planted foot does not slide
  (within about 1 px of the + on the rug, f621–628), and no joint breaks.
- **B3–B6 and B8's shoe:** the picture matches round 3 apart from two in-between
  frames (f332, f348), which look right.
- **Facts:** `python3 verify.py` passes, and nothing new is claimed.
- **Captions and read-aloud text:** they match the script. I did not transcribe
  the narration again, since the audio is unchanged.
- **Sound:** −14.2 LUFS, true peak −1.2 dBTP, A/V 0 ms.

### What the instructions should have said

- Look for specks that flash for a few frames when something moves fast. The
  calm-stretch check skips those frames, and stills rarely land on them.

## Round 3 · 2026-12-27

**Verdict: ship.** Nothing has to be fixed before upload. The collar no longer
trembles, nothing else shimmers, and no outline is broken. Three nits follow;
none is worth a render of its own.

Checked on the render committed in fc24ca4 (studio at 3c742ba): 41.73 s, 1252
frames, audio identical to round 2. This round covered the places changed since
round 2, and every shape's outline and steadiness, because the way round ends
and ellipses are drawn changed.

- **Round 2:** r2#1 to r2#4 are fixed. r2#5 was skipped on purpose.
- **QA's miss:** the collar trembled in both earlier renders, and rounds 1 and 2
  didn't see it. They compared stills, not consecutive frames.
- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. Both warns are accepted
  below.

Evidence is in `review/r3/`. Every tile is labeled with its frame number.

### Shimmer

I followed edges frame by frame, to a fraction of a pixel, through 22 calm
stretches covering every shot, in this render and in round 2's. The number is
how far an edge jumps one way and straight back.

| Collar ends, largest jump | Round 2 | Now |
|---|---|---|
| B1, spark held (f1–33) | 3.1 px | 0.2 px |
| B1, startled (f44–69) | 3.0 px | 0.3 px |
| B9, finger stopped (f874–888) | 3.0 px | 0.3 px |
| B9, startled (f962–988) | 2.9 px | 0.3 px |
| B10, key coming up (f1000–1023) | 3.0 px | 0.6 px, one frame |
| B11, relief (f1232–1251) | 3.1 px | 0.0 px |

`review/r3/collar-r2-r3-f11-17.png` shows the collar's end in both renders.

- **Everything else:** hair, sleeves, hands, shoe, key, knob and the light's
  edge show only single jumps, nearly all under 1 px and none over about 2 px.
  The larger ones sit where a flat slope or a settling move exaggerates them,
  and round 2's render has the same ones there. None repeats like the collar's
  did.
- **What still moves back and forth is meant to:** the four − jostling on the
  fingertip in B11, blinks, pulses, and the head settling once as the child
  stops in B7 (f642–646).

### Outlines

I compared every frame with round 2's. Outside the shots changed on purpose
(B6, B10, B11), only the collar's ends and the shoe's toe differ by more than a
hairline. The toe is about 2 px fuller and rounder, which is fine. I also looked
at each shot enlarged: no gaps, notches or flipped round ends.

### Round 2's points

- **r2#1, B11: fixed.** Each − sinks in at its own finger, all four at once
  (f1102–1106, f1181–1186), and they come out together on the key's blade. None
  crosses another finger. Against the upper row's single file, "넓게" now reads.
  (`review/r3/b11-key-f1099-1120.png`, `review/r3/b11-compare-f1160-1217.png`)
- **r2#2, B11: fixed.** The elbow stays bent, so the sleeve reads as an arm. The
  smile goes from cheek to cheek with the eyes shut, and reads at 270 px.
  (`review/r3/b11-relief-f1217-1251.png`, `review/r3/phone-270px.png`)
- **r2#3, B6: fixed.** The slide starts as the shoe lands. The main part of the
  move now takes 12 frames (f513–525) instead of 8. It is still brisk, but it
  reads as one rub, and it ends six and six.
  (`review/r3/b6-slide-f493-545.png`)
- **r2#4, B10: fixed.** The key lies in an open hand before the cut, and the
  close-up starts from the same hand. (`review/r3/b10-key-f993-1042.png`)

### Optional nits

#### 1. B11: the eyes shut before the key touches

The relief shot opens with open eyes for one frame (f1218). From f1219 they are
shut in the smile, but the key reaches the knob only around f1226–1230. The
child is relieved about a quarter second early. Starting the smile when the key
arrives would fix both.

#### 2. B11: a dark sliver at the back of the neck

In the last shot a strip of the far sleeve, about 8 px wide and 30 px tall, shows
between the collar and the back (near x 325, y 775). It is hardly visible at
phone size. (`review/r3/outline-nits.png`)

#### 3. B1 and B9: the sleeve's upper edge is slightly wavy near the cuff

The edge has shallow bumps of a few pixels at x 365–440, y 890–950 while the
finger points. It is steady and was there in round 2.
(`review/r3/outline-nits.png`)

### check-render's warns

- **`cues`:** B2's footprints are accepted as in round 2. B6's slide is new:
  its cue is on "문지르면" (f493), but the shoe is still coming down and can only
  rub once it lands, so the wait is right.
- **`seen`, walk signs leaving the frame early:** accepted, as before.

### Checked and fine

- **Sign counts in the changed shots:** B6 goes from three and three to six and
  six. B10 has four −. Both rows of B11 have four at every step; for a moment
  some overlap on the way to the knob.
- **Facts:** `python3 verify.py` passes. The new B11 picture fits C15 better
  than before.
- **Audio:** −14.2 LUFS, true peak −1.2 dBTP, A/V 0 ms.
- **Not repeated:** narration and captions, which are unchanged since round 2,
  and the shots that match round 2 apart from the collar.

### What the instructions should have said

- Compare consecutive frames in calm stretches, not only stills. check-render
  could measure this: an edge that jumps more than about 1 px and straight back,
  over and over, is a tremble.

## Round 2 · 2026-12-27

**Verdict: ship.** Nothing has to be fixed before upload. Five optional points
follow. If there is one more render, take r2#1 and r2#2 first.

Full pass on the render committed in 4e759b5 (studio at 519d7ba): 41.73 s, 1252
frames. The hands were redrawn and shared drawing code changed, so every beat
was checked again. The audio is sample for sample the same as in round 1.

- **Round 1:** r1#2 to r1#6 are fixed. r1#1 is mostly fixed, and what is left
  is r2#1. r1#7 was accepted as it is.
- **The hands read** as pointing, startled, gripping a key and hanging loose,
  also at 270 px. The switches between them cause no visible fault.
- **check-render:** 0 fail, 2 warn, 16 pass, 4 skip. Both warns are accepted
  below.
- **For the human:** r2#2, the last picture, is a matter of taste.

Evidence is in `review/r2/`. Every tile is labeled with its frame number.

### Must be fixed before upload

None.

### Optional, most useful first

#### 1. B11: the four − leave together now, but still file out over the index finger

- **Where:** f1182–1188 (39.4–39.6 s),
  `review/r2/b11-compare-f1180-1188-close.png`; the same at f1102–1108,
  `review/r2/b11-key-f1100-1106-close.png`.
- **What works:** the contrast with the bare finger reads. For 1.1 s
  (f1146–1178) four − are bunched on one fingertip above and spread over four
  fingers below. Then the upper ones go one by one and the lower ones set off
  together.
- **What is left:** the lower four slide up across the fingers as one slanted
  row and reach the key over the index finger. The little finger's − crosses
  the other three. The new grip adds to this: the open palm (f1024–1034) shows
  metal only at the thumb, so the lower fingers seem to hold nothing. C15 is
  about the charge entering the metal all over the gripping skin.
- **Fix:** let each − sink into the fist at its own finger, all at once, and
  come out together on the key's shaft. Drawing the key's bow deeper in the
  open palm would help too.

#### 2. B11: in the last shot the straight arm looks like a sash

- **Where:** f1226–1251 (40.9–41.7 s), `review/r2/b11-relief-f1218-1251.png`.
- **What is wrong:** once the key touches, the sleeve is one straight band
  across the sweater, in the collar's color, with no elbow and no edge line. At
  phone size the band reads first and the arm second. The bent arm at f1218–1222
  reads at once. This is the picture the video ends on.
- **The smile** is there from the shot's first frame, for 1.1 s, but it is
  nearly the child's everyday mouth (compare f1010), only slightly wider at the
  end. It says "fine", not "relieved".
- **Fix:** keep a bend in the elbow at contact, by standing the child a little
  closer or lowering the elbow. Make the smile clearly wider than the everyday
  one.

#### 3. B6: the slide is too quick to feel like rubbing

- **Where:** f515–533 (17.2–17.8 s), `review/r2/b6-slide-f505-533.png`.
- **What is wrong:** production is right that it is rushed. The shoe moves
  121 px, and 97 of those pass in 8 frames (f520–528, 0.27 s), while three
  grains cross at the same time. The result, six and six, does read, and it
  holds for about a second.
- **Fix:** start the slide when the shoe lands (about f505). The shoe now waits
  there for ten frames while the caption already says "문지르면". That gives
  almost twice the time without changing the beat's length.

#### 4. Nit, B10: the fist opens again at the cut

At f1023 the fist is already closed round the key. At f1024 the close-up starts
with an open hand, which then closes on "꼭" (`review/r2/b10-grip-f1022-1099.png`).
The closing itself reads well, finger by finger. Holding the key loosely in the
shot before would join the two.

#### 5. Nit, B9: the − shrink to about half size on the way to the finger

That keeps the fingertip visible, which was the point of r1#3. At 270 px the
bars can no longer be made out at f930, only blue dots. The four are clear just
before and again on the knob, so nothing is lost.

### check-render's warns

- **`cues`, B2 footprints:** accepted. The word starts at f84 and the first
  print shows at f97. Until about f92 the camera is still pulling back and the
  spot is not in view. Both prints land while "걸어왔으니까요" is being said
  (f84–113).
- **`seen`, walk signs leaving the frame early:** accepted, as in round 1.

### The critics' points (critique-cut.md)

| Point | Now |
|---|---|
| Both: no gap on "떨어지기만 해도" | Fixed: the gap opens at f225 and is wide by "정전기가" (f236) |
| Codex: the child arrives at the door twice | Fixed: the door first shows at f809 |
| Codex: footprints look like stains | Fixed: heel and ball read as shoe prints |
| Claude: − cover the grip | Fixed: they wait by the wrist until "불꽃은" |
| Claude: the dry side is short | Better: dry by f763, then 0.8 s with the two − |
| Claude: the slide looks small | Still holds: r2#3 |
| Claude: smudges under the sweater | Fixed: the far hand and white line are gone |

### Checked and fine

- **Hand switches, frame by frame:** pointing to startled takes one frame
  (f35–36, f950–951) and the fingers spread over the next two, which suits a
  shock. Startled to loose fist (f89–90) falls inside the camera move. In the
  walk both hands stay fists, with no jumps.
  (`review/r2/b1-b9-startle-hand.png`)
- **Spark:** its end stays on the fingertip in B1 and B9 until it goes out, and
  it never crosses the hand. In B9 the four − stop at x 663, behind the
  fingertip at about 678, so the gap is clear before the spark.
  (`review/r2/b9-spark-f926-992.png`)
- **B3 contact:** the shadow under the sole joins the grains' strip at landing
  and splits off as the shoe lifts. Five grains cross in 13 frames, quick but
  countable from the rings.
- **B8 without sound:** it reads as wet and then dry. The film, the beads on the
  shoe and the wet patch are gone within 8 frames, and the clouds and sunset
  look is gone with the haze. It says "wet floor" more than "humid air", and the
  caption covers the rest.
- **Sign counts:** as in round 1, equal in every shoe shot. B7 goes 0 to 4, B8
  goes 4 to 2 on the shoe and 2 to 4 on the walk, and B9, B10 and both rows of
  B11 have four −.
- **Walk:** the planted toe stays within 2 px against the + on the rug. The
  first − passes the lower ear, never the eye, nose or mouth.
- **Phone scale** (`review/r2/phone-270px.png`): faces, hands, signs, key and
  captions read, apart from r2#5.
- **Captions and narration:** both match script.md. The words, take and audio
  are unchanged, so round 1's transcription still holds.
- **Facts:** `python3 verify.py` passes, and there are no numbers on screen. The
  new pictures claim nothing new.
- **Audio:** −14.2 LUFS, true peak −1.2 dBTP, A/V 0 ms.

### What the instructions should have said

- Say which shots to compare for an expression. A smile has to be judged against
  the character's everyday face, not on its own.
- When a drawing is replaced, check again what the old one was there to show.
  Here the new grip is a better hand but shows less of the key being held.

## Round 1 · 2026-12-27

**Verdict: fix then ship.**

First render, committed in 61ff90e, 41.73 s (1252 frames), inside the 40–50 s
target. The poster look holds up: the face, hands, knob, signs and captions
read at 270 px wide, the walk doesn't slide, and the signs balance across
every cut. Two pictures don't show what the sentence says, and both are the
point of their beat: "넓게 빠져나가서" (r1#1) and "떨어지기만 해도" (r1#2).

- **check-render:** 0 fail, 1 warn, 17 pass, 4 skip. The warn is judged below.
- **No fix needs the script.**
- **For the human:** r1#4 (does the haze read as humid air?) and r1#7 (four −
  beside two +) are matters of feel.

Evidence is in `review/r1/`. Every tile is labeled with its frame number.

### Issues

#### 1. B11: "넓게 빠져나가서" shows the charges leaving in single file, the same as the bare finger

- **Where:** f1179–1205 (39.3–40.2 s), `review/r1/b11-compare-f1160-1203.png`;
  the same in the close-up, f1100–1118 (36.7–37.3 s),
  `review/r1/b11-key-f1099-1118.png`.
- **What is wrong:**
  - The held pose works (f1146–1178, 1.1 s): four − bunched on one fingertip
    above, one on each finger below.
  - Then the lower four queue up. The front one leaves first, and the others
    slide forward across the neighboring fingers and cross the front finger
    one at a time (f1182, f1185, f1191). The upper row does the same.
  - Both rows end alike, with four − on the knob, and hold that for 0.4 s.
  - So on the word "넓게" the picture shows a narrow way out, and the charge
    seems to run through one finger. C15 says the opposite: it is shared over
    the gripping skin. The storyboard also asks for "side by side through the
    key" and "all four at once, each from its own finger into the key".
- **Fix:** all four − go into the key at the same moment, each straight from
  its own finger, and only then run along the metal to the knob. The upper
  row keeps its one-spot queue. Do the same at f1100.

#### 2. B3: the shoe never visibly leaves the rug on "떨어지기만 해도 정전기가 생겨요"

- **Where:** f210–278 (7.0–9.3 s), `review/r1/b3-b4-contact-f168-398.png`.
- **What is wrong:**
  - The shoe rises 46 px from f228, but the sole stays in front of the purple
    rug, with no gap and no shadow. f278 looks like a shoe standing on a rug.
  - The first strip of wall under the sole appears at f345 (11.5 s), in B4 on
    "다 돌아오지는". That is 3.9 s after the lift starts.
  - The landing has the same problem. The sole crosses the rug's back edge at
    f176, 21 frames before it lands on "닿았다" (f197), so nothing marks the
    moment of contact. The grains then jump over a strip of bare rug.
  - This is the episode's main claim (C1), and B5 and B6 build on it.
- **Fix:** make contact and gap visible. For example, a dark contact shadow
  under the sole that is tight at f197 and splits from it at f228, plus a lift
  large enough to clear the rug's back edge before B3 ends. The cue's own note
  asks for "a dark gap opens under it".

#### 3. B9: the four − hide the fingertip and fill half the gap just before the spark

- **Where:** f929–941 (31.0–31.4 s), `review/r1/b9-clump-f929-947.png`.
- **What is wrong:**
  - At f933 the bunch spans x 566–739. The fingertip is at x 678 and the knob
    starts near x 800, so the bunch covers the whole finger and sticks 61 px
    out into a gap of about 120 px.
  - The storyboard asks for "overlapping in a single spot". On screen it is a
    cluster hanging in the air, and the spark starts from it, not from the
    finger. This is the one shot that has to show "손끝이 닿기 직전".
  - The comparison's upper row (f1146–1178) is milder: 532–689, tip at 746.
- **Fix:** stack them tighter and further back, so the front edge stops at the
  fingertip and the tip and the dark gap stay visible until the spark.

#### 4. B8: the haze reads as clouds or wind across a setting sun

- **Where:** f694–764 (23.1–25.5 s), `review/r1/b8-weather-f700-786.png`.
- **What is wrong:** it no longer looks like rain, as the human asked. But flat
  level bars beside a round amber disc on a dark sky make a sunset with streaky
  clouds, or wind lines. With the sound off, only the caption says "습한". The
  bars also stop at the disc's edge, so the disc looks like an object in the
  sky rather than light on a wall. The wet film does read: teal round the sole
  and the rug, gone when dry.
- **Fix:** let the haze pass in front of the light too, as wide soft-colored
  banks low around the shoe instead of thin bars high up. Or drop it and let
  the film carry the humid day. The human should judge this one.

#### 5. B9: for three frames the spark is drawn through the fist

- **Where:** f949–951 (31.6–31.7 s), `review/r1/spark-retreat-f34-954.png`.
- **What is wrong:** at f949 the spark jumps to a much longer bolt whose left
  end lies on the fist, about 170 px behind the fingertip, while the hand has
  barely moved. In B1 the opposite happens: at f36–38 the spark hangs loose,
  away from the finger.
- **Fix:** tie the spark's left end to the fingertip on every frame of the
  flinch, or put the spark out on the flinch's first frame.

#### 6. Nit, B11: the relief shot opens on the startled mouth

At f1218–1230 (40.6–41.0 s), on "덜 아파요", the child still has the round open
mouth of the shock; the smile is there by f1236, which leaves it about 0.5 s
before the video ends. Start the shot with the mouth nearly closed, so the
smile lands on the word.

#### 7. Nit, B7 and B8: the still end frames show four − beside two +

At f637–693 and f823–837 the first two + have passed out of the frame, right
after B5 and B6 taught that the counts match. Nothing is wrong: each + appears
in the frame with its −. A viewer who counts the still picture gets 4 and 2.
Leave it unless the human notices.

### check-render's warn

`seen` flags walk signs that leave the safe area in under 30 frames. Accepted:
the camera travels with the child, every + is seen appearing at the foot that
made it, and the − are what the beat counts. walk2's first two + (after 2 and
17 frames) are carried over from the shoe shot, not new.

### Checked and fine

- **Sign counts:**

  | Beat | − | + |
  |---|---|---|
  | B5 | 3 | 3 |
  | B6 | 6 | 6 |
  | B7, one pair per lift (f579, 593, 607, 621) | 0 → 4 | 0 → 4 |
  | B8 humid | 4 → 2 | 4 → 2 |
  | B8 dry | 2 | 2 |
  | B8 walk, two more lifts (f801, 815) | 2 → 4 | 2 → 4 |
  | B9, B10, B11, each row of the comparison | 4 | none shown |

  In the grains before B5: 5 cross, 2 return, 3 stay, over 3 empty rings.
- **Claims:** the grains carry no sign or name before B5 (C5). In B8 the −
  leave only along the film, never into the air, and drying adds none (C7–C9).
  New − come only from foot lifts. The comparison gives both rows the same four
  −, which C15 supports. Only the way they leave is wrong (r1#1).
- **Walk, every frame** (`review/r1/b7-walk-f573-636.png`): measured against
  the + on the rug, the planted toe stays within 1 px (f593–597, f607–611,
  f621–628). No joint breaks. The first − rises over the hip and shoulder and
  covers the lower ear for one frame (f583); it never crosses the eye, nose or
  mouth.
- **Spark before contact:** the finger stops at f872 and the spark comes at
  f934 across a clear gap. On frame 0 the gap, spark and face all read at once.
- **B6** is the only slide. **B4**'s two returns and one failed return read.
- **The human's storyboard notes:** the shoe has a sole and reads as a shoe;
  the hand closes round the key finger by finger; no rain.
- **Phone scale** (`review/r1/phone-270px.png`): signs, grains, key and
  captions read. The weakest are B6's discs, still told apart by color.
- **Captions:** all match script.md's Display text, on one line, over flat
  dark ground. B5's + and − discs read as signs, not dashes.
- **Narration:** the storyboard's Read-aloud text matches script.md. Whisper
  hears the same sentences except likely mishearings: "전화" for "전하",
  "불끝" for "불꽃", "개보세요" for "대 보세요". The human approved this take.
- **Facts:** `python3 verify.py` passes. There are no numbers on screen.
- **Audio:** −14.2 LUFS, true peak −1.2 dBTP, A/V 0 ms.

### What the instructions should have said

- For full-frame pictures check-render skips centering and bounds, so the
  instructions should name what replaces them: must-see parts inside the safe
  area, plus a look at 270 px.
- check-render can't tell whether two things touch. An episode about contact
  needs a check by eye, or a measured gap, at the words for touching and
  parting.
