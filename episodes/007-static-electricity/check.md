# Render check · 007-static-electricity

**Pass**: 0 fail, 2 warn, 16 pass, 4 skip · contact sheet `check/sheet.png`

| Check | Status | Summary |
|---|---|---|
| freshness | pass | render.mp4, cues.json and the studio code all match this storyboard.json |
| technical | pass | 1080×1920 yuv420p bt709 tv, 30 fps, 1252 frames (41.73 s); audio 48000 Hz, last 100 ms at -120 dBFS |
| bounds | skip | every frame is a full-frame picture that bleeds off the edges on purpose: see `seen` |
| centering | skip | B1 —, B2 —, B3 —, B4 —, B5 —, B6 —, B7 —, B8 —, B9 —, B10 —, B11 — (px off x 540: all ink / picture without edge labels; tolerance ±25; full-frame pictures are composed off center on purpose) |
| legibility | pass | smallest glyph "그" 41.4 px in captions "그래서 한쪽은 ," (floor 30 px, 29 text items) |
| overlaps | pass | no text meets other text, lines, or a fill drawn over it (in or across elements); no entrance draws while an exit is still visible |
| labels | skip | no edge label has another element's line nearby |
| captions | pass | all 29 captions appear 0–0 frames after their cue (limit 3), on one line, inside the caption zone |
| readable | pass | every name and label stays fully visible at least 30 frames |
| reaction | pass | B1 ≤3, B2 ≤3, B3 ≤3, B4 ≤3, B5 ≤3, B6 ≤3, B7 ≤3, B8 ≤3, B9 ≤3, B10 ≤3, B11 ≤3 (frames from each beat's first word to the first visible change, ≤ where the shot is compared with itself without the cue; — = no cue on that word; limit 3) |
| cues | warn | 2 cues show nothing within 5 frames of their word: B2 f84 hook.prints +18; B6 f493 shoe.slide +20 |
| blank | pass | the visual zone is never empty for more than 3 frames in a row |
| shots | pass | every frame draws exactly one full-frame picture |
| seen | warn | every must-see part (knob, hand, face, spark, print, shoe, grain, sign, key) stays inside x 140–940, y 240–1250 on every frame; signs the camera leaves behind sooner than 30 frames: walk1's 0 after 16, walk1's 1 after 16, walk1's 2 after 19, walk2's 0 after 2, walk2's 1 after 16, walk2's 2 after 19, touch's 3 after 8, touch's 1 after 12, touch's 0 after 29 |
| caption-ground | pass | nothing lighter than gray 45 within 24 px of any caption |
| still | pass | the picture never stands still for more than 22 frames (from f1060; limit 36) |
| spark | pass | sparks on f0–35, f934–950, f1100–1120; at most 3 new shapes in one second (f0; limit 3) |
| tiles | pass | 44 frames match their single stills in every 16 px block (within 12 levels; limit 24) |
| loudness | pass | -14.2 LUFS integrated (target -14 ±1), true peak -1.2 dBTP (max -1), range 2.9 LU |
| av-sync | pass | render audio is 0 ms off against narration.mp3 (limit ±20 ms) |
| words | pass | 15 of 15 words after a pause start within 50 ms of an audible onset (widest "떨어질" at 10.84 s, +50 ms); limit ±200 ms |
| loop | skip | the storyboard promises no loop (no "loop": true) |

**cues** (warn)

- `check/cues-1.png`: cues: B2 hook.prints at f84
- `check/cues-2.png`: cues: B6 shoe.slide at f493
