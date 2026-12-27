# Render check · 008-warm-cool-breath

**Pass**: 0 fail, 1 warn, 17 pass, 4 skip · contact sheet `check/sheet.png`

| Check | Status | Summary |
|---|---|---|
| freshness | pass | render.mp4, cues.json and the studio code all match this storyboard.json |
| technical | pass | 1080×1920 yuv420p bt709 tv, 30 fps, 1302 frames (43.40 s); audio 48000 Hz, last 100 ms at -120 dBFS |
| bounds | skip | every frame is a full-frame picture that bleeds off the edges on purpose: see `seen` |
| centering | skip | B1 —, B2 —, B3 —, B4 —, B5 —, B6 —, B7 —, B8 —, B9 — (px off x 540: all ink / picture without edge labels; tolerance ±25; full-frame pictures are composed off center on purpose) |
| legibility | pass | smallest glyph "그" 41.4 px in captions "그런데 후— 불면" (floor 30 px, 26 text items) |
| overlaps | pass | no text meets other text, lines, or a fill drawn over it (in or across elements); no entrance draws while an exit is still visible |
| labels | skip | no edge label has another element's line nearby |
| captions | pass | all 26 captions appear 0–0 frames after their cue (limit 3), on one line, inside the caption zone |
| readable | pass | every name and label stays fully visible at least 30 frames |
| reaction | pass | B1 —, B2 ≤3, B3 ≤3, B4 ≤3, B5 —, B6 ≤3, B7 ≤3, B8 ≤3, B9 ≤3 (frames from each beat's first word to the first visible change, ≤ where the shot is compared with itself without the cue; — = no cue on that word; limit 3) |
| cues | warn | 5 cues show nothing within 5 frames of their word: B5 f538 lane.warm +11; B5 f547 lane.peel +27; B6 f771 lane.warm +11; B8 f1035 try.warm +11; B9 f1253 try.warm +34 |
| blank | pass | the visual zone is never empty for more than 3 frames in a row |
| shots | pass | every frame draws exactly one full-frame picture |
| seen | pass | every must-see part (eye, lips, hand, ticks, label) stays inside x 140–940, y 240–1250 on every frame |
| caption-ground | pass | nothing lighter than gray 45 within 24 px of any caption |
| still | pass | the picture never stands still for more than 1 frames (from f0; limit 36) |
| spark | skip | sparks on no frame; at most 0 new shapes in one second (f0; limit 3) |
| tiles | pass | 36 frames match their single stills in every 16 px block (within 10 levels; limit 24) |
| loudness | pass | -14.1 LUFS integrated (target -14 ±1), true peak -3.4 dBTP (max -1), range 4.2 LU |
| av-sync | pass | render audio is 0 ms off against narration.mp3 (limit ±20 ms) |
| words | pass | 26 of 26 words after a pause start within 170 ms of an audible onset (widest "후우" at 31.24 s, -170 ms); limit ±200 ms |
| loop | pass | 314 visual-zone pixels differ by more than 16 levels between the last and first frame (limit 500) |

**cues** (warn)

- `check/cues-1.png`: cues: B5 lane.warm at f538
- `check/cues-2.png`: cues: B5 lane.peel at f547
- `check/cues-3.png`: cues: B6 lane.warm at f771
