# studio

Remotion project: style guide and reusable scene components. 1080×1920, 30 fps.

- `src/style/theme.ts`: palette, type scale, easing, Shorts safe area. Scenes use
  these tokens instead of literal values.
- `src/style/fonts.ts`: Pretendard (Korean/Latin) and KaTeX faces, loaded with
  `loadFont()` so frames never capture a fallback font. Code that measures
  text goes through `components/measure.ts`, which waits on `fontsLoaded`
  (not `document.fonts.ready`) and fails the render if measuring throws.
- `src/components/`: primitives (`Tex`, `PaperRect`, `Equation`, `Body`, ...),
  each specced in the storyboard that introduced it. Each is registered in
  `StoryboardPlayer.tsx` with the live state it lets other elements read
  (`scene.state`: a sheet's box, a body's center and heading) and, if any,
  the elements it is drawn beneath; otherwise draw order is declaration order.
- `src/storyboard/`: plays an episode's `storyboard.json` with the frame numbers
  in its `cues.json`. `src/episodes/<slug>/` wires one episode to it with
  `makeEpisode` (`Episode.tsx`) and registers it in `Root.tsx`; the composition
  id is the slug. Scripts pass an episode folder's own `storyboard` and `cues`
  as props, so scratch copies render too. A storyboard with a `Camera`
  (`components/Camera.tsx`) is shown through it, clipped just inside the
  visual zone, and the probe clips its geometry the same way; a caption with
  `until` ends there instead of at the next caption.
  `params: {cut: true}` on an `appear` or `exit` makes it take no frames, and
  that entrance doesn't wait for the exit: a clean cut between two shots.
- `src/components/poster/`: the poster look (episode 007 on): near-black navy,
  one hard-edged shape of light, a child as the recurring character. An episode
  opts in with `"look": "poster"` in its storyboard, which gives the navy
  ground, `$+$` / `$-$` captions drawn as the picture's discs, and PNG frames.
  Its elements are whole shots (`Stage`, `ShoeStage`, `KeyStage`,
  `TouchCompare`, `BreathStage`, `BreathCompare`), registered `full` in `StoryboardPlayer.tsx`; each computes
  its state in a pure function of the frame (`stageAt`, `shoeAt`, ...), which
  `poster.test.ts` runs over the episode. Colors and strokes: `poster` in
  `theme.ts`. `LightCut`'s clipped group is keyed by frame, or a long render
  keeps stale tiles of it (black squares).
  The child's movement is solved once per shot, ahead of time and from the
  shot's own timeline alone (`body` on `motion`'s curves and springs), so every
  render thread gets the same numbers whichever frame it draws first. `walk`
  plans the walk step by step; `hook` holds what the child does at the door, one
  table per `acting` (`zap`, `again`, `idea`, `brace`), keyed to a cue of the
  shot; `tread` moves the close-up's shoe. The storyboard says what happens and
  when it lands, these files how it gets there. How far hair, collar and hem
  swing after the child is the score's `swing`: half and once in a shot that
  explains, in full only for a peak.
  The reusable layer is `kit`, `motion`, `body` (with `child`, `jointHand`),
  `softHead`, `light`, `figure`, the close-ups' `hands` (pointing, round a key,
  the open palm), `shoe` and `key`, `signs` and the set pieces in `set`. The whole shots
  belong to their episodes, `Breath*` to 008 and the rest to 007, and so do
  `walk`, `hook` and `tread`, which act in 007's: a new episode writes its own
  from that layer.
  In 008 `air` moves the breath and the room's air as counted grains, step by
  step from the shot's first frame, once per shot; `breath` holds the mouth and
  the body behind it. The count is the explanation, so `breath.test.ts` holds
  the breath's share at the hand to the research, the grains off the hand, and
  the loop's last frame to its first. `softHead` is the head for a close-up,
  worn when `Child` gets `lips`: a natural short cut (one swappable shape),
  brow, tall eye, and a mouth on the profile. The older head in `child` is for
  wide shots; close up its hair is a comb of lobes.
- `src/probe/`: with the `probe` prop, a composition logs what every frame
  draws (lines, fills, text ink, glyph heights) for `check-render` and
  `measure-tex`; the player marks elements `data-el`, text items `data-text`.
  It reads strokes from `line`, `polyline` and `rect` only, so curves are
  drawn as polylines (`components/geometry.ts`).
  A `full` element reports only its parts marked `data-see`: those the viewer
  must be able to see.
- `src/compositions/StyleSheet.tsx`: visual check for the style guide.
- `src/brand/`: channel branding (루트와이, √y) as stills in the `brand` folder:
  `Logo` (transparent), `Avatar` (profile picture, 800×800), `Watermark` (video
  watermark, 150×150), `Banner` / `BannerEn` (channel banners for the Korean
  and English channels; `showSafeArea` outlines what every device shows).
  `makeEpisode` also draws `Logo` on every frame of every episode, as
  `channelMark` in `theme.ts` places it.
- `.claude/skills/`: Remotion's official agent skills (markup, render, captions,
  docs), loaded when an agent works in this directory. Not committed, since
  their repo declares no license; install them after cloning (below).
  `skills-lock.json` records what was installed.

Prerequisites: Node 22.18 or later (the `.mts` scripts run directly; CI
uses 24), ffmpeg with libmp3lame, `python3` (standard library only; CI uses
3.15, and macOS's own 3.9 can pass what CI fails: `brew install python`), and
[uv](https://docs.astral.sh/uv/) for `align.py` and `check/evidence.py`,
which fetches their Python (3.10–3.12 for the aligner) and packages.
`narrate.mts` needs `GEMINI_API_KEY` in the repo-root `.env`, and
`critique.mts` the Codex CLI and Claude Code (`claude`).

```sh
npm i
npx skills add remotion-dev/skills -a claude-code --copy -y \
  -s remotion-markup -s remotion-render -s remotion-captions -s remotion-docs
npm run dev                                   # Studio preview
npm run lint                                  # eslint, tsc over src/ and scripts/
npm test                                      # vitest: timeline, components, validator, cue freshness
npm run verify                                # both, then every episode's checks (CI runs this)
npx remotion still StyleSheet out/a.png --frame=45
npx remotion still StyleSheet out/a.png --props='{"showSafeArea":true}'
npx remotion render StyleSheet out/a.mp4
npx remotion still Avatar out/brand/avatar.png
npx remotion still Banner out/brand/banner.png --scale=1.25   # 2560×1440 for TV
npx remotion still BannerEn out/brand/banner-en.png --scale=1.25
npx remotion still Logo out/brand/logo.png
npx remotion still Watermark out/brand/watermark.png
```

Narration and production (API keys in the repo-root `.env`; `ep` is
`../episodes/<slug>`):

```sh
# Critique by Codex and a fresh Claude in parallel, both read-only (briefs in
# scripts/critique/; one file, a section per critic): a script variant
# before its takes, and the first render
#   → $ep/critique-script.a.md (critique-script.md for script.md), critique-cut.md
node scripts/critique.mts $ep script script.a.md
node scripts/critique.mts $ep cut
# Right after the script: one TTS take of every Read-aloud line in script.md
# (or a variant), plus a sped-up copy (episodes play at 1.08x)
#   → $ep/take<N>.wav, take<N>@1.08.wav, take<N>.txt
node scripts/narrate.mts $ep --script=script.a.md --tempo=1.08
# Listening page for the checkpoint: each script's take, with its captions
#   → $ep/takes.html (--tempo=1.08 shows only that speed; --fragment to
#     publish as an artifact)
python3 scripts/takes-view.py $ep --tempo=1.08
# The human picks a script; record its take in $ep/narration.json:
#   {"source": "take1@1.08.wav", "take": "take1.wav", "tempo": 1.08, ...}
# Word timestamps for the picked take (first run downloads 1.3 GB); the
# storyboard is written against these. Exits 1, naming the words, if the take
# skips or adds speech.
uv run scripts/align.py $ep/take1@1.08.wav $ep/take1.txt $ep/take1@1.08.words.json
# Check storyboard.json against script.md, research.md and the storyboard
# agent's rules (exit 1 on errors; a pause that differs from the script is a note)
python3 scripts/validate-storyboard.py $ep
# Checkpoint page for the human: captions, each cue under its word, narration
# in sync → $ep/storyboard.html (final narration if built, else the picked take)
python3 scripts/storyboard-view.py $ep
# From narration.json's take: insert pauseAfter silences, normalize to -14 LUFS
#   → $ep/narration.mp3, words.json, cues.json (stamped with the storyboard
#     and the take, which render.mts and check-render refuse to mismatch),
#     and a copy of the narration
#     in public/episodes/<slug>/ (gitignored), which the composition plays.
#     An episode renders only after this has run; the rest of the studio
#     needs no episode media.
python3 scripts/build-cues.py $ep
# A still at every beat's endFrame (safe-area guide on) → $ep/frames/
node scripts/beat-stills.mts $ep
# Video from Remotion (BT.709), narration muxed by ffmpeg as 48 kHz AAC
#   at crf 14 → $ep/render.mp4, stamped with the storyboard's, the studio code's and
#   cues.json's hashes; then check-render (--no-check to skip; its failures
#   fail the step)
node scripts/render.mts $ep
# Check a render: freshness (storyboard and code), technical, bounds,
# centering, legibility, overlaps (in and across elements, fills included),
# label ownership, captions, readable time, reaction, cue timing, blank
# frames, loudness, A/V sync, words vs audio, loop. Thresholds: `checks` in
# theme.ts. → check.json, check.md, check/ (labeled contact sheet, cited
# frames, before/after pairs) in $ep or --out <dir>; exit 1 on a fail. The
# files carry no timestamps: re-checking an unchanged render changes nothing.
# Full-frame pictures (the poster look) bleed off the frame, so instead of
# bounds and centering: one picture a frame (shots), must-see parts inside the
# safe area on every frame (seen), dark round every caption (caption-ground),
# no long standstill (still), no strobing spark (spark), and frames equal to
# single stills (tiles). Such a picture moves on every frame, so reaction and
# cue timing compare each cue's shot with the same frame drawn without the cue;
# a cue that changes nothing fails.
node scripts/check-render.mts $ep [--out <dir>]
# Ink box and smallest glyph of TeX as the studio renders it (default size
# type.mathInline; --display for \displaystyle; --token=mathDisplay | --size=N)
node scripts/measure-tex.mts '\dfrac{x}{2}' 'x^2 = 2' --display
# TTS samples of scripts/tts-compare/sentences.json → out/tts-compare/
node scripts/tts-compare/compare.mts synth gemini gemini-3.8-flash-tts Kore kore
```

A released episode rebuilds from its GitHub Release: the release holds the
original take as FLAC, and its notes give the steps (FLAC → WAV → atempo →
build-cues → render), written for the scripts at the release's tag, so run
them there.

Remotion is free for individuals and companies of up to 3 people; see its
[license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
