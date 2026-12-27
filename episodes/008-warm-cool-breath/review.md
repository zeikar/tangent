# Review · 008-warm-cool-breath

## Round 1 · 2026-12-27

**Verdict: fix then ship.** Facts, narration, captions, timing and the loop hold.
Four things in the drawn air work against the words and need a fix (r1#1–4). None of
them needs the script. Three more are optional (r1#5–7), and one phrase in the take
needs the human's ear (r1#8).

Checked on commit 2abaf3f: 43.40 s, 1302 frames. The drawing itself (hands, mouths,
face) is the other reviewer's. Evidence is in `review/r1/`.

- **check-render:** 0 fail, 1 warn, 17 pass, 4 skip. The warn is judged below.

### Fix

#### 1. B4–B6: the air stops short of the palm

"손에 닿는 건" (f412–512) is about what reaches the hand, but nothing touches it at
the middle of the palm. The nearest grain ends 36–42 px before the palm's edge
(median over y 720–820, seven frames f454–512). That is about 1.4 cm at this zoom,
more than the gap B7 labels "약 1 cm". It looks as if the air hits a pane of glass.
At the finger bases the gap is 19–27 px. B5 has 21–33 px, and B6 34–40 px, so the
warm air of "그래서 따뜻하죠" doesn't arrive either. At 1 cm (B7, B8) the grains do
reach the palm.
(`b4-at-hand.png`, `b4-frames.png`)

Fix: let the stream run up to the skin before it turns, at 15 cm as at 1 cm. The
storyboard's AT THE HAND note ("lands in front of the palm") should say so too.

#### 2. B9: blue grains lie on the hand while it moves away

From about f1220 to f1256 (40.7–41.9 s) one to three full-size blue grains sit on the
fingers and the palm, for example f1230, f1244, f1250 and f1256. This is the moment
the viewer watches the hand, and they look like spots on the skin. The spec says that
the air never passes through the hand and leaves nothing on it. No other beat I
sampled has it (B3–B6 every 6 frames, B8 every 4).
(`b9-blue-on-hand.png`)

Likely cause, from reading the code and not tested: in `air.ts` the stream takes over
room grains up to `hx + 4`, and stream grains are drawn over the hand. Room grains the
hand has just uncovered then change layer.

#### 3. B4: "대부분 주변 공기" looks more orange than it counts

The unit test counts grains and passes, but the eye sees painted area. In the last
4 cm before the palm, within 25 px of the axis, orange covers 41% of the colored
pixels on average (f450–512), against the 31% research gives for 15 cm. It swings
between 22% and 69%, and the 69% falls on f462, while "대부분 주변" is being spoken.
Over the whole height of the stream it is 28%, so the picture isn't wrong. But the
orange core is what stands out, also at phone size, and the swell on "대부분" (1.2×)
hardly shows.
(`b4-at-hand.png` f462, `b4-frames.png`)

One reason is size: inside the stream blue is drawn at 0.82 and orange at up to 0.92,
so an orange grain covers about a quarter more. Fix: draw the two at the same size
there, spread the orange more evenly near the palm, and make the swell on "대부분"
clearer. B9 (f1266–1286, on-axis 34–56%) gains from the same fix.

#### 4. B6: two blue grains stand still in the open mouth

From f656 to f819, over 5 s, one blue grain sits inside the open mouth and one just
past the lips, at the same spots, while the orange breath streams past them. The beat
is about breath leaving unmixed, and the spec wants it almost all orange up to 5 cm.
(`b6-stuck-blue.png`)

Likely cause, not tested: room grains closer than 2 units to the lips are never taken
along (`x > Math.max(2, r[0])` in `air.ts`). The hoo stream doesn't show it.

### Optional

#### 5. B6: a dark hole where the "후" was

After the stream ends, the space between mouth and hand is nearly empty of blue at
f644–652 and has filled by about f665. The room's air seems to vanish just as "하"
starts. Letting the blue come back sooner would fix it. (`b6-hole.png`)

#### 6. B6: the palm warms after the word

"따뜻하죠" is spoken f780–794. The warm spot starts to show around f788 and is at full
size from about f800, so it stands for 20 frames before the cut. Starting it on
"그래서" (f771) would put it on the word.

#### 7. B5: the first heat lines get lost in the breath

At f553–571 the wavy lines leave the palm toward the mouth and cross the incoming
stream, in a tone close to its orange. From f579 on they stand clear above the
fingertips and read well. Keeping them closer to the hand would help "열을".
(`b5-heat.png`)

#### 8. For the ear: "거의 닿게 대고" (29.9–30.7 s)

Two Whisper models, on the whole audio (one of them) and on this phrase alone (both),
hear "거리 닿게 되고". The caption shows the right words. If the human hears it clearly,
nothing is needed; if not, it takes a new take.

### The two studio-wide settings

Both are justified. Neither hides a fault.

- **`checks.onset.lookbackMs` 150 → 200.** The breathed ㅎ of "후" hisses at about
  −40 dB for 160–170 ms before the vowel (9.14–9.30 s and 38.83–38.99 s). At 150 the
  check finds no onset for these two words, though they are only 60 and 50 ms off. The
  limit that judges a word, ±200 ms, is unchanged. I ran both values over the renders
  on disk (003, 005, 006, 007, 008): apart from these two words only one changes, in
  005 (4.28 s), and it is outside the limit either way.
- **`--crf=14`.** The loop is truly closed: lossless stills of f0 and f1301 differ in
  2 pixels. I rendered the episode at the old 18 as well. There the encoder alone makes
  about 1,425 pixels differ, over the limit of 500; at 14 it is about 335 (the check
  counts 302). The last frame is also closer to its lossless still (223 pixels off
  instead of 1,136). The cost is file size, 15.9 MB here against about 10 MB. It
  applies to every later episode and is a better source for YouTube's own encoding.

### Checked and fine

- **Warn, four late `warm` cues:** accepted for B5 (it lands on "열을"), B8 (color and
  the wide eye carry "따뜻하죠" on time) and B9 (a slow fade by design, gone by about
  f1280). B6 is r1#6.
- **Facts:** `verify.py` passes. Every spoken line matches its claims, with "대부분" and
  "둘 다 따뜻해요" as research words them, and mixing explained by a thin stream, not a
  fast one. The only number on screen is "약 1 cm" (C7). Grains never change color, and
  the blue at the hand is the room's blue (C11).
- **Narration:** the read-aloud text matches the script, and the transcript matches it
  apart from r1#8. The viewer gets 2.3 s to blow after "불어 보세요".
- **Captions:** 26 of 26 match the script's display text, on one line, centered, in the
  zone, on their cue. The shortest stands 0.7 s ("주변 공기가").
- **Timing:** the mouth, the color in B2 and B8, and the stops land on their words. In
  B7 the caption and the mouth come 100–170 ms after the "후" begins to hiss, within
  the limit.
- **Thin against thick:** in the first 6 cm the "하" is about two to three times as
  wide as the "후", so "가늘게" and "굵게" read.
- **B8:** no blue between lips and palm at f1149, and the gap stays open.
- **End frames:** all nine match the storyboard, apart from r1#1–4.
- **Length:** 43.4 s, inside the 40–50 s target.

### For the human

- B8's surprise happens in a small place: the orange in the gap is about 80 px wide.
  The eye and the warm palm carry the moment more than the air does.
  (`b7-b8-gap.png`)
- B2 leaves the right half of the frame empty for 3.2 s, as the storyboard asks.

### What the instructions should have said

- When a picture explains by counting, measure painted pixels too: a test on grain
  counts passes while the area says something else.
- check-render could test full-frame shots for grains drawn over the hand, and for the
  distance between the air and the palm.
- check-render took 73 s here, not about 12.
