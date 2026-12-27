# Review · 008-warm-cool-breath

## Round 4 · 2026-12-28

**Verdict: ship.** The new hand holds up in every beat that shows it. One small note
(r4#1) that need not hold the episode.

Checked on the final render, the one with the thinner, fainter palm lines, sha256
`f3a9a74081df12e64133fed8a04c8df8f8313eed13137833528c1dbdf7083f79`: every beat with the hand, both hand
moves every 2 frames at the cuff, and every beat end. Evidence is in `review/r4/`.

- **check-render:** 0 fail, 1 warn, 17 pass, 4 skip. `freshness` passes and the
  hash is the same before and after the check. My first run failed `freshness` because
  render.mp4 was replaced while it ran: it read the old file's stamps and loop (328
  pixels), then the new file's hash.
- **The replaced render** (`bb580fd1…`, thicker palm lines): nothing in this round was
  measured on it but that first loop count. All 1,302 frames of my first extraction
  match the final render. I have no copy of the old file and its code was never
  committed, so I could not compare its pixels. Its check.json differs from the final
  one only in the three hashes and the loop count.
- **Looked at again:** the hand at 15 cm (f400, f795) and in B8 (f1060, f1130). The palm
  lines are thin, taper out and stay behind the warm spot. (`hand-final.png`)

### Issues

1. **r4#1, optional · B7 f907–1025 · the 1 cm bracket sits left of the gap.**
   (`b7-gap-r3-r4.png`) It spans x 439–471, while the gap at the lips while blowing is
   about x 459–485. So its middle is about 17 px left of
   the gap's, and its left leg stands under the lip. In round 3 it was about 8 px further
   right, with the right leg touching the palm. The storyboard asks for this shift, and
   with "약 1 cm" right below it still reads. If B7 is opened again: put the bracket a
   little higher, where the palm curves away, and centre it.

### Checked and fine

- **The hand as a drawing:** four fingers and a thumb that grows out of the palm, the
  near fingers overlapping the far ones, one clean outline. It reads as an open palm
  at full size and at phone size. The faint palm lines do not compete with the warm
  spot. (`ends.png`, `b5-b6-hand.png`)
- **Air lands on the palm:** the median gap from the last grain to the skin is 12–21 px in
  B4, 10–13 px in B5 and 1 px in B6, close to round 2 (14–19, 8–11, 1), and grains
  touch it in every beat.
- **No grain on the hand:** 723 frames scanned for blue, orange and grey on skin (every
  frame from f820, every third before, without B2): none. The same scan does find the
  blue ones of round 1. No orange on the lip in B8 either.
- **Heat lines (B5):** they start at the little finger's edge, as in round 3, first
  faint at f556. (`b5-heat.png`)
- **Warm spot:** in the middle of the palm, under the lines, and as strong as in round 3
  (ΔE 6.9–7.3 in B6 where both hands show bare palm). At rest it is 0.6. (`b8-hand.png`)
- **The gap:** the palm's edge at the lips moved by at most 2 px, so it is still about
  1 cm.
- **Fringe and fingertips, B7–B9:** the fingers are 12–28 px taller in the close shots
  and stay clear of the hair. The dark side of the fingers sets them off from the lamp.
  (`fingertips.png`)
- **Seam to the cuff:** closed on every frame looked at in f864–908 and f1218–1262. The
  hand bends in the sleeve without a jump; B7's move speeds up and slows down evenly.
  (`b7-move.png`, `b9-move.png`)
- **Safe area:** palm and fingertips pass `seen` on every frame. The thumb is left out
  of that check, as the storyboard's SAFE AREA note allows. It now reaches x 982 in the
  wide shot (955 before), 98 px from the frame's edge, so nothing is cut.
- **Loop:** 314 pixels differ (limit 500).
- **Warn, five late cues:** the same five as in round 3, accepted for the same reasons.
- **Unchanged:** the audio is identical to round 3, sample for sample, and captions are
  the same in the 28 frames compared. `verify.py` passes.
- **Poster tests:** all 26 pass, but "lands on the palm and never goes over it" ran past
  vitest's 5 s limit twice while the machine was busy. It passes with a longer limit.
- **007:** not rendered again. In the shared files only the open palm's code, the 1 cm
  bracket and the added color changed, and 007 uses none of them.
- **Upload tray:** `publish/008-warm-cool-breath.mp4` is this render (same sha256).

### What the instructions should have said

- Record the render's sha256 before and after the review, and start again from the check if
  it changed.

## Round 3 · 2026-12-28

**Verdict: ship.** r2#1 is fixed, the paler warmth still reads, and I found nothing new
to fix. r1#8 ("거의 닿게 대고") is still with the human.

Checked on render `a7292e0b…` (commit 2016e86): the changed parts in every beat with the
hand or the face, and 40 frames across the whole video. Evidence is in `review/r3/`.

- **check-render:** 0 fail, 1 warn, 17 pass, 4 skip. The warn is judged below.

### Checked and fine

- **r2#1, grains on the lips: fixed.** The lips cover what has not left them. No frame
  of B8 f1044–1149 has an orange spot on the lip (54 had one). Clean in B1–B5, B7 and B9
  too. (`lips.png`)
- **Warmth at phone size:** it still says "따뜻하죠". At its fullest the spot is 7.2–7.3
  from the skin color (OKLab ΔE ×100, where about 2 is barely noticeable); it was 11.7.
  At 200 px wide B8 is clear. B6 is faint but visible next to the bare palm before it,
  and the orange breath and the smiling eye carry the word with it. The spot is full at
  f780 in B6 and f1046 in B8, while the word is spoken. I would not make it paler.
  (`phone.png`, `warm-r2-r3.png`)
- **At rest** the spot can hardly be seen (0.8 in B4), so in B5 the palm visibly warms
  on "손의 열을" and cools again.
- **Warn, five late cues:** accepted. The four `warm` cues are as in round 2. New is B5's
  heat, "+27". In the pixels the first line shows faintly at f556 and in full by f562,
  while "가져가서" (f554–569) is spoken, so it is on time. I did not trace why the check
  counts more. (`b5-heat.png`)
- **Heat lines:** they fade in as they leave the hand, with no thorn and no blue bead on
  them.
- **"하":** the upper lip's rim runs out without a drop under the nose, in B1, B2 and B6.
  (`haa-lip.png`)
- **B8 hair:** the front strand stays attached at f1044 and f1056. (`small-fixes.png`)
- **B7:** the short bracket sits right under the gap, as wide as it, with no grain in
  it. "약 1 cm" is clear.
- **B2:** nothing shows under the lower collar any more.
- **Unchanged:** the audio is identical to round 2, sample for sample, and so are the
  cue times and captions. Loop: 340 pixels (limit 500). `verify.py` and the 26 poster
  tests pass.
- **007:** rendered again with this code, since `child.tsx` changed. All 1,252 frames are
  identical to the render with the code from before 008.

### What the instructions should have said

- Nothing new.

## Round 2 · 2026-12-27

**Verdict: fix then ship.** One small fix (r2#1), new in this render. r1#1–7 are all
fixed, the new framing holds, and 007 is untouched. r1#8 is still with the human.

Full pass on render `5b1d248c…`: 43.40 s, 1302 frames, uncommitted on top of 829b4fb.
The art is the drawing reviewer's. Evidence is in `review/r2/`.

- **check-render:** 0 fail, 1 warn, 17 pass, 4 skip. The warn is judged below.

### Fix

#### 1. Every "후": breath grains lie on the lips

In round 1 the lips cut off the grains still in the mouth. Now those grains are drawn
over the face, so one or two dots sit on the lips. In B8's close-up it shows: in 54 of
the 106 frames f1044–1149 there is a clear orange spot, up to about 18 px wide, on the
lip or the skin behind it (f1050, f1080, f1125). It looks like a mark on the lip and
blurs the pursed mouth. In B7 the off-white grains lighten the lower lip (f1000). In
the wider shots the dots are about 10 px (f230, f480, f611). The spec keeps orange off
the palm because it looked like blood; the same holds here.
(`lips.png`, `lips-round1.png` for comparison)

Cause: `Blower` no longer draws the grains behind the lips first, and `Breath` lets
them come up between x −15 and −4, which is still behind the pursed lips' front. That
suits the open mouth, not the pursed one. Fix: for "후", show a grain only from x 0 on,
or draw those behind the lips before the child again.

### Round 1's issues

| Issue | Now |
|---|---|
| r1#1 air short of the palm | Fixed. Median gap at mid-palm 14–19 px in B4 (was 36–42), 8–11 px in B5 (21–33), 1 px in B6 (34–40), and in each sampled frame some grains touch. (`b4-at-hand.png`) |
| r1#2 blue on the hand | Fixed. None on any frame f1150–1295, none in B3–B8 sampled every 8 frames. (`b9-hand.png`) |
| r1#3 "대부분" too orange | Fixed. Near the palm orange is 21% of the painted pixels on the axis (was 41%), at most 39% on one frame. The swell at f455–460 now shows. |
| r1#4 blue in the open mouth | Fixed. (`b6-mouth.png`) |
| r1#5 dark hole | Fixed. By f652 the space holds as much blue as at the start of B3. |
| r1#6 late warmth | Fixed. The spot is full at f780, on "따뜻하죠". |
| r1#7 heat lines | Fixed. They leave upward, clear of the orange, and the first is whole before the camera pulls back at f579. (`b5-heat.png`) |

On r1#3, the paint now shows a little less orange than the 31% research gives for the
middle of the stream, and about its 21% average for the whole stream. "대부분" is true
either way.

### Checked and fine

- **Warn, four late `warm` cues:** accepted. B5 lands on "열을", B6 is full on its word,
  B8 is full by f1046 while "따뜻하죠" is spoken, and B9 is a slow fade by design.
- **B9's hand:** it eases off from "손을" (f1198), moves visibly from about f1218
  ("떼" is at f1229), and has all but arrived by f1274. The mixed stream stands at the
  far hand for about 0.4 s before the color fades at f1287, as "시원해져요" ends. The
  warm spot is gone by about f1275.
- **007:** I rendered all 1,252 frames with the code from before 008 (a4bfc40) and with
  the current code. Every frame is identical.
- **Warm spot:** soft, no rings or steps, in the render as in lossless stills. The bands
  in some of my contact sheets come from the sheets' palette. (`warm-spot.png`)
- **B7:** "약 1 cm" and the marks at lips and palm are on screen from f907 on and clear
  of everything. The gap stays open.
- **B8:** no blue between lips and palm. The wide eye, raised brow and warm palm come
  together on the word.
- **Audio:** identical to round 1, sample for sample, so are the captions and the
  transcript. Loudness, sync and word timing pass.
- **Facts:** `verify.py` passes. No claim or number on screen has changed. The poster
  unit tests pass (26).
- **Loop:** lossless stills of f0 and f1301 differ in 24 pixels, by at most 22 levels;
  325 in the video (limit 500).
- **End frames:** all nine match the updated storyboard, apart from r2#1.

### What the instructions should have said

- Grains over the face are a layer mistake like grains over the hand. One test for both
  would have caught this.
- Say how to check a shared-code change against an older episode: render it whole with
  the old and the new code and compare frame hashes. It took about a minute.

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
