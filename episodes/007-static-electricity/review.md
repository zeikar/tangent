# Review · 007-static-electricity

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
