# Milestone 2 notes

A running log of milestone 2: episodes produced through the stage agents in
`.claude/agents/`, orchestrated from the main conversation by the `episode`
skill. The question is milestone 1's: which stage bottlenecks next. Per
stage, record agent time, human wait, blockers, repeated or mechanical work,
and silent failures.

## Log

### Skills, one fixer, two variants (2026-09-26)

Milestone 1's next-step candidates 1–3, done before episode 002's production
(decisions.md → Pipeline, Agents). The first bullets describe stage skills
as first built; "Agents instead of forked skills" below replaced them the
same day.

- **Briefs → skills.** Research, script, storyboard, production, QA, and
  publish are skills that run as forked subagents: each call starts a fresh
  context with the skill as its task, runs in the background, and returns a
  report; SendMessage resumes the agent for a revision or fix round. The
  orchestrator's own procedure, never written down in milestone 1, is the
  `episode` skill. Narration stayed tools (`narrate.mts --script`,
  `takes-view.py`) rather than an agent: none of its steps need judgment. The
  topic brief was being written in a parallel session and stays in
  `docs/briefs/` for now.
- **Constraints from the Claude Code docs** that shaped the skills: a forked
  skill doesn't see the conversation, so each skill stands alone; a stage
  agent spawning its own reviewer, as milestone 1's script agent did, would
  compete with the Codex critique and QA, so the writer, storyboard, and
  production agents get no Agent tool; a forked skill invoked while the same skill is still running blocks
  the orchestrator until it returns, so of the two script writers one runs in
  the background and the other holds the turn.
- **Relay cost:** once production starts, the production agent owns every
  fix, spec and code alike, and renders itself. QA numbers its issues, and
  the orchestrator sends one combined round (the human's notes first, then QA,
  then chosen critique points) instead of routing each fix to its owner.
- **Taste vs. luck:** two writers draft independently; the takes page puts
  both scripts at every speed on one page for the pick. The first render goes
  to the human for feel while QA and the Codex cut critique run in parallel.
- **Two fresh-eyes reviews before first use** (a skill reviewer agent and
  Codex) found mostly handoff gaps between skills, not problems inside one:
  the validator rejected the pacing changes production was now allowed to
  make; resuming from which files exist would skip checkpoints (QA writes
  `review.md` before the human's first look), so each episode now keeps
  `checkpoints.md`, which also records why the human picked a variant; a
  content change after the first render had no owner; the script skill had
  no way to take revision notes; and the storyboard's proxy render needs
  wiring that only exists once production starts, so production now owns
  `storyboard.json` from its start and the storyboard agent lists the
  extents it couldn't measure.
- **Agents instead of forked skills** (same day, before first use). Weighed
  against `plugin-dev:agent-development`: the stage roles are delegated work,
  which agent definitions are for, while the runbook is a procedure for the
  main conversation and stays a skill. What decided it: two writers of the
  same role run in parallel, the task is a plain message, and each role gets
  its own tool list. The topic brief became `tangent-topic` too. Narration
  speed is fixed at 1.08× (episode 001's pick), so the human compares
  scripts, not speeds, and the writer budgets at 5.3 syllables per second.
- **To watch in episode 002:** whether a fresh storyboard agent realizes the
  writer's `Visual` lines without the writer's context or a proxy render;
  whether one fixer's context holds up over several rounds; how long the
  added first-look checkpoint waits on the human.

### A freer topic agent (2026-09-26)

Episode 002's topic search ran four rounds in a parallel session (the pool
reached ~1,200 lines and some 45 candidates), and the human called the ideas
formulaic: mostly "why does everyday X do Y". The brief had the agent mine
popular Shorts, search suggestions, and Q&A sites, fill six fields per
candidate (evidence links, Korean coverage, production), bring 12–15, and
keep any field under a third; each round of feedback added another filter or
score. The same pattern as the script brief in milestone 1: rules forced on
the writer made the output safe and busy.

`tangent-topic` now gets one bar (a "wait, what?" and one picture that makes
it obvious), is told to start from what surprises it rather than from what's
popular, brings only ideas it would bet on (five to ten) with four short
fields, and names the one it would make first. `docs/topics.md` was reset to
the human's taste (their own words), what was made, and the ideas already
shown or rejected, by name only; the old rounds' notes are in git history. A
fresh reviewer caught that the first reset also dropped the shown list, so
the new agent would likely have repeated them.

### Whole-project review (2026-09-27)

Before episode 002, four fresh reviewers (rendering code, pipeline scripts,
agents and docs, architecture) and a Codex review read the whole repo. Codex
and a reviewer found the top two player bugs independently.

- **Silent failures fixed.** The player replaced an element whose id was
  reused after its exit, and the validator allowed it. `build-cues.py` took
  the take as free arguments, so cues from an unapproved take (001's 1.0×
  pair) passed every freshness check; it now reads `narration.json` and
  stamps the take into `cues.json`. `visibleAtStart` worked only in
  PaperRect and Note. `align.py`'s word check could never fail; it now fails
  on a word score below −5 or a gap over 1.5 s (001's takes: worst −2.6,
  widest 0.84 s; a phrase the take skips scores −9 to −13, an unscripted
  line leaves 5.1 s). Also: shared temp paths between runs, a stale
  `check.json` left by a crashed check, parallel takes claiming one number.
- **Ways back.** The runbook offered "restoryboard" after a rejected first
  look, but no agent could do it (the storyboard agent stops once
  `cues.json` exists). It now has a Going back section and a When a tool
  fails list.
- **Tests.** `npm test` (vitest: timeline, validator, cue freshness) and
  `npm run lint`, which now type-checks `scripts/` too.
- **Left for episode 002's build:** one schema for storyboard and cues
  (defined in four places today), and a player core that doesn't import
  PaperRect. 002's new components should shape both.

### Episode 002, the Moon's rotation (2026-09-27 → 28)

Published 2026-09-28 (https://youtube.com/shorts/WDywGPVblfU), 48.9 s, the
first episode through the stage agents. Times are wall clock.

- **Topic (~20 min agent):** the freer brief brought nine ideas; the human
  picked their own instead (the Moon turns once per orbit) and set the
  criteria: the picture first, and Korean coverage no longer counts.
- **Research (~30 min):** 16 claims, verify.py passes. It caught a premise
  the topic overstated (a month wouldn't show the far side in sunlight) and
  "dark side" as misleading rather than wrong.
- **Scripts (~10 min each, one revision):** both writers independently
  cut the Earth coda to stay under 50 s, and both critiques converged
  (open on the non-rotating Moon, lighten the mechanism, flip the myth at
  the end). Parallel takes claimed take1 and take2 cleanly (the new `wx`
  reservation's first real use).
- **Wording (two retakes):** the human picked by ear, then the new Claude
  critic and the human found words a listener can't follow once ("위쪽",
  "앞서", "부푼 쪽", "도로 당겨", "지구 방향을 지나쳤어요"). A survey of
  Korean 윤문 tools found none that caught these; the rules went into
  narration.md instead. The last wording was judged on the storyboard page,
  with the picture.
- **Storyboard (~30 min, re-synced twice):** eight new general components
  and a seamless loop (start and end at 6 o'clock). Re-syncing to a retake
  only moved anchors, since every cue binds to a word.
- **Production (~30 min):** generalized the player (Scene.state, a registry,
  draw order from data) with 001 frame-identical, and found a words-check
  detector miss that QA diagnosed and the orchestrator fixed (12dc309).
- **First look, one fix round (~15 min), QA ship:** the human liked the
  first render; the round was legibility only (sizes, holds, easing), taken
  from where QA and both critics converged.
- **Publish:** sources compacted to four and a 우주 이야기 playlist opened,
  both the human's calls; channel.md updated.
- **Human wait:** overnight between the storyboard page and approval; every
  other checkpoint came back within minutes.
- **Silent failures:** none reached the render. The checks that fired were
  the ones added in the review (take stamp, aligner, validator).
- **Side exploration:** a mascot, drawn as SVG by two agents (~6/10) and as
  six Codex image concepts (better), is on hold; the SVG drafts are in
  `git stash`.

### First audience numbers, a hook on frame 0 (2026-09-28)

YouTube Studio's automated review of the channel, hours after 002 went up
and two days after 001: average view rate 135% on 002 (66 s on a 49 s
video), about 68% of viewers still there at 47 s of 001's 47.5 s, but only
about 42% of feed viewers staying to watch on both (the same figure for
each; possibly a channel total). 10 likes, 1 comment, 3 subscribers. Too
early and too few views to read closely.

- **The view rate is mostly the loop.** Shorts replay on their own, and
  both episodes end on their first frame, so viewers slide into a second
  pass. The review's advice to build loops describes what we already do.
- **An end-of-video ask for comments** (the review's other tip) wasn't
  taken: it breaks the loop and the script brief's no-"구독과 좋아요" rule.
  A pinned comment can ask a follow-up question at no cost to the video.
- **The hook was the real finding.** Frame 0 of both had no text (the first
  caption faded in at its word, ~0.4 s) and a drawing about half the frame
  wide at the top of an otherwise empty frame. 002's first line, "달은
  자전을 안 한다고요?", also presumed a belief most viewers don't hold.
  Now the player draws the first caption from frame 0 with no fade (check-render's
  caption check accepts a caption cued at frame 0), the script and
  storyboard agents write for that first frame, and the cut critic judges
  it. A question header held for the whole video was the other option; the
  human found it too much. First used in 003.

### Episode 003, the mirror's left and right (2026-09-28 → 30)

Published 2026-09-30 (https://youtube.com/shorts/JbPU1ruxlSM), 41.5 s, the
first episode under the frame-0 hook.

- **Topic:** the human's own list of six; the mirror on the orchestrator's
  pick (the first frame is recognizable, the answer flips the question).
- **Research:** why a mirror *seems* to swap left and right is contested
  in psychology, so the topic was reshaped to state only the comparison's
  geometry, with the floor mirror shown as scenery (people still report a
  left-right swap of their own body in it).
- **Scripts:** both critics found each variant's comparison beat the
  hardest to follow, and both fixes carried it with the raised hand. The
  human asked what 견주면 meant; narration.md now prefers everyday words.
- **Storyboard:** the hook question was 5 eojeol and 814 px, too long for
  one caption, so the caption drops 거울은 while the take still says it
  (the human's pick over a split or a retake).
- **Production:** six new components (Mirror, Person, Hand, DirArrow, Ring,
  Scenery); the frame-0 caption, untested on a real render until now,
  passed as built.
- **First look → a cut beat:** after reading YouTube's AI outline of the
  topic, the human found the render somewhat hard to follow. The handedness
  step (a right hand's image is a left hand's shape) made five steps and
  contradicted the hook for 13 s; cutting it and retaking fixed both. As
  in 001, the fix was subtraction.
- **Fix rounds (4):** sync to the cut script; a Camera push-in and a caption
  that ends on an anchor (so the loop's last frames carry none); a camera
  interpolation bug; and at the final checkpoint a cuter figure, chosen
  from three styles shown as stills before any render (chibi; nails tried
  and dropped).
- **Silent failures, all caught by QA, none by the checks:** take3's
  "바닥에 눕히면" sounded like "바닥이 높이면" to Whisper while align.py
  passed it (forced alignment can't hear a mispronunciation); the camera
  bob passed check-render; and the chibi commit's claim that the classic
  look was unchanged was false (a pixel diff against the old studio found
  it).
- **Two process notes:** checking the new player on 002 started rebuilding
  a shipped episode's media until the human stopped it; shared-code checks
  belong on the episode in production or a scratch copy. And YouTube
  labeled 001 and 002 as AI from Gemini TTS's SynthID, so disclosure is Yes
  from 003 on (channel.md).
- **Human wait:** minutes at every checkpoint; the one block was a fresh
  clone without `.env`.
- **Left for later:** a channel mascot (the human's idea; the chibi Person
  is a reusable figure meanwhile) and a first-caption fit that keeps the
  subject word.

### Episode 004, magenta missing from the rainbow (2026-10-03 → 04)

48.4 s. Topic to upload in about 17 hours, most of it the overnight wait
before the first look.

- **Topic:** the human's own idea, 003's next candidate. The orchestrator
  swapped 003's note of a spectrum bending into a ring for a cone-response
  slider as the key picture: the ring shows where magenta sits, not why it's
  missing. The ring stayed as the ending.
- **Research (33 min):** the core held, and in a form that doesn't depend on
  how the curves are scaled (C6: the single wavelength with the magenta
  mix's L:S drives M about 5×). It caught two overreaches before anything
  was drawn: a chip mixed from red/green/blue bar colors is off by up to 74°
  of hue (C18), and "L responds at short wavelengths" doesn't explain
  violet's reddish tint (C16). Neither changed the insight, so topic.md was
  corrected without a human question.
- **Scripts:** both critics flagged each variant's reason beat (b's
  "끼어 있어서예요" heard as a fact about position, a's "M을 더 세게" heard as
  stronger than L and S, which is false). The human picked b, which names
  the cells by wavelength instead of L/M/S. The two writers shared one
  scratchpad and one overwrote the other's syllable counter; revision
  messages now name a subfolder per variant.
- **Title bait:** the human asked whether "마젠타는 존재하지 않는 색" would be
  a lie. Flat, it is (C9), so it went in the title as a question and the
  hook stayed; topic.md carries the note to publish.
- **Storyboard:** approved without notes. Colors computed from wavelength
  (CIE 1931 → sRGB, negatives clipped so the red end stays clear of theme
  red), cells yellow/teal/purple so none reads as an RGB "red cell".
- **Production (35 min):** five new components; the color and cone math
  lives once in light.ts and is tested against the storyboard's check
  values. Two renders failed bounds: the encoder spreads a saturated edge
  1–3 px, so a band drawn exactly at x 140 fails; production moved the axis
  4 px in. The 4:2:0 check found only 1–2 px fringes on wide color areas.
- **First look:** no notes on the flow. QA's Whisper and a spectrogram said
  take1's "…남보" sounded like 남복; the human heard a 1.8 s clip and kept the
  take. The cut critic caught what QA didn't: theme red (a rose) on B5's
  overshoot could read as magenta in a video about magenta; it became
  hatched teal.
- **Fix round (1, 15 min):** that, the loop's uncurl (the chip hid the
  opening ring), a slower sweep, B2's empty middle, the curl's stall, a
  label gap. One player easing rule changed (an appear growing out of a
  point), so QA did a full pass; no shipped storyboard uses it.
- **AI disclosure back to No:** 003's Yes put the label over the Short,
  where 001 and 002's No left YouTube's detected label in the description.
  channel.md had said animated content's label sits in the description;
  that held only for No.
- **Brown and gray:** "갈색도 무지개에 없는데?" is answered in a pinned
  comment (C8), the first one; publish.md's format has no slot for it yet.
- **Reopened at the final checkpoint:** the human found B5's "세게
  건드려요" awkward and wanted the cells' real names, as Namuwiki gives
  them: L, M, S 원추세포, said in full. That made a rewrite of three lines,
  a retake (take3, which also fixed the 남보 doubt), and two short fix
  rounds (sync to the take; QA's r3#1, a red-end pulse on "긴 파장 쪽부터").
  Full names cost 4 s; "가운데" for "엘과 에스 원추세포 사이에" won 1.5 s
  back. The wording a viewer hears once is worth a listen before the final
  checkpoint, not after.
- **Chat quotes out of the repo:** the repo is public, and checkpoints.md
  and the notes quoted the human verbatim. They now record decisions and
  reasons, summarized (episode runbook, decisions.md, the topic agent);
  the existing files were rewritten the same way, and 004's commits were
  squashed before the push.
- **Uploaded from a phone:** the human was away, so the final cut, the
  thumbnail frame and publish.md went to the phone and the upload happened
  there.
- **Left for later:** a storyboard rule to keep elements 4 px inside the
  bounds; a pinned-comment slot in publish.md.


### 004's first numbers, the answer came late (2026-10-04)

YouTube Studio's automated review about 6 hours after upload: 1,170 views,
424 engaged, 38.7% of feed viewers staying to watch, average view duration
27 s (55.85% of 48.4 s), 3.41 h watched, 7 likes, 1 comment.

- **The feed number didn't move.** About 40% stayed, as on 001 and 002
  (~42%), so neither the frame-0 caption (from 003) nor 004's hook shows an
  effect either way at these counts.
- **Those who stayed left before the answer.** 3.41 h over 1,170 views is
  10.5 s a view, so the 27 s average is over about 455 views, roughly the
  engaged ones (inferred, not YouTube's stated definition). 27 s is where
  B5 ("엠 원추세포가 가운데 끼어 있거든요", 26.2 s) begins; the answer, "이게
  마젠타예요", comes at 38.5 s. 002's average view rate was 135% and 001
  kept ~68% at 47 s, both measured hours after upload. 004's mechanism
  (B2–B5, 6.8–33.5 s) was the longest yet, and the full cone names added
  4 s of it at the final checkpoint.
- **Taken:** the review's tip to compress the mechanism, as a "Telling it"
  line in the script brief (get to the answer well before the end; cut
  steps, not the answer). The script critic reads that section too.
- **Not taken:** a stronger first two seconds (e.g. magenta bouncing off
  the rainbow under "무지개에 없는 가짜 색?"). The human found it vague, the
  feed number is the same as on 001 and 002, and "가짜 색" is the flat claim
  the title avoided (C9).
- **Still open:** the retention curve, to see whether viewers left at B2's
  graph or at B5, and 003's numbers at the same age.

### Episode 005, Hilbert's hotel (2026-10-04 → 05)

Published 2026-10-05 (https://youtube.com/shorts/wxwNU1ga1Ks), 44.9 s, the
first episode written under "get to the answer well before the end": room
1 empties at 9 s and the odd rooms at 25 s.

- **Topic:** the human's own idea from the 2026-09-28 list, the
  orchestrator's first pick for its quick picture-led answer. The human
  then found the hotel itself common and the *why* more interesting, so the
  topic was reshaped around it: a 10-room hotel pushes its last guest out,
  and n → 2n pairs the naturals with the evens. The hotel stayed as the
  hook (the human's pick over reframing as "naturals vs. evens").
- **Research (~20 min):** "1924년 강연" is wrong (a 1924–25 lecture
  course), Gamow spread the story without inventing it, the buses aren't
  Hilbert's, and "셀 수 없이" contradicts the term 가산 for naturals and
  evens (C19). None changed the insight.
- **A race at the reshape:** the reshape went to the research agent
  mid-run; the orchestrator committed its first report and spawned the
  writers before it handled the message and revised research.md, so both
  writers had to be told. A mid-run message to an agent means waiting for
  its next report before acting on the files.
- **Scripts:** both critics said revise, none restructure. Variant b found
  that a spoken 2 collides with 이 (이 번 방, 이번엔) in a numbered-room
  episode, so neither script says 2 aloud. The human picked a by ear,
  overnight; terms like 가산/비가산 stayed out (a label with no picture),
  and the uncountable was lined up as its own episode.
- **Storyboard (~25 min), approved without notes:** the frame-0 caption
  dropped 방이 to fit 4 eojeol, as 003 dropped 거울은.
- **Production (~25 min), first look, one fix round (~15 min):** three new
  components (Hotel, RoomArrows, NumberRow) and a per-piece fade. QA caught
  a flying '8' reading "810" beside the '10' for 3 frames, which no check
  flags (same row, boxes 8 px apart). Both critics wanted a question in the
  first caption; the human kept the statement, with the title carrying the
  question. A white edge needed 8 px, not 4, inside the bounds.
- **Playlist:** 집합론, the human's pick after 무한 이야기, 무한의 크기 and
  상상 속 수학 felt off. The orchestrator's own edit to publish.md used stale
  string offsets and glued two notes lines; the publish agent repaired them.
  An agent's file is better changed by that agent.
- **Human wait:** overnight before the takes, then about 8 h at the final
  checkpoint; every other checkpoint came back within minutes.
- **Left for later:** check-render compares gray only (blue → red is
  invisible to it) and has no minimum gap for text passing near text; a
  storyboard rule to keep white edges 8 px inside the bounds.

### Episode 006, 2, 3, 4, 82000 (2026-10-10 → 11)

Published 2026-10-11 (https://youtube.com/shorts/fmwFDarylG0), 46.0 s, the
human's own pick (OEIS A258107, seen on Numberphile) ahead of the lined-up
uncountable episode. It went through two scripts, two storyboards and two
productions, because a metaphor flagged at the takes was deferred.

- **Topic and research:** a light search found Numberphile's 2015 video and
  no Korean one. Research pinned the honest wording: a(6) is unknown, the
  11-million-digit search covered bases 2–5 only, and "no more terms" is a
  conjecture.
- **Scripts and takes:** the human merged the two variants, taking a's
  opening and b's ending, which also brought the length under 50 s. The
  human asked what "줄에 불이 켜진다" meant by ear. The orchestrator
  deferred it to the storyboard page instead of treating it as a script
  note.
- **First pass (~50 min production):** storyboard approved, render, QA fix
  then ship. At the first look the human removed the dotted gap: 2, 3, 4,
  82000 side by side read as a sequence. A stop message reached the
  production agent after it had finished and rendered fix round 1. The
  work was kept, since Sequence without the gap carried over.
- **Rewrite:** on listening again the human dropped the lamp-and-row wording
  from the narration and stated the rule directly ("다 영과 일로만 이루어진
  수"). Three takes followed, one per round of the human's wording:
  - take4 was the rewrite;
  - take5 changed B8's "쓰여야" to "이루어져 있어야" and B9's "둘부터" to
    "이부터";
  - take6 changed B4's "쓰이는" to match.
  The takes ran 44.7, 43.8 and 42.3 s for 223–228 syllables (5.0–5.4
  syllables per second at 1.08×), so the same text can vary by 1–2 s
  between takes. "쓰이는" went into korean-polish's rules.md as a 번역투
  example. **A wording the human can't parse by ear at the takes is a
  script note then, not a storyboard question:** the deferral cost a
  storyboard, a render and a fix round.
- **Restoryboard (~15 min) and production (~20 min):** a ✓ beside each
  row's digits replaced the lamps, keeping reason (red digits) and verdict
  together, about 60 px apart. The new B6 "5진법까지는요?" is one eojeol,
  which the validator's 2–4 rule rejected. Now a one-eojeol Display is its
  own caption. take6 breathes in two beat gaps, so those beats have
  pauseAfter 0. QA said ship on the first render; the human approved it as
  is.
- **Critics on 2 fps stills:** one claimed the counter appeared during B2.
  The storyboard put it on B3's first word. Timing claims from the cut
  critique need checking against cues before they count.
- **Publish:** playlist `정수론` over `수열`, a field name like 집합론, with
  1/3 in base 12 as the lined-up second. The human uploaded before the
  chat's final approval and asked that, from now on, the description's
  hashtags also end the title. YouTube rejects < and > in metadata, so
  A258107's English name was described in Korean.
- **Human wait:** overnight between the second take and the rewrite's
  storyboard; every other checkpoint came back within minutes.

### Episode 007, static electricity (2026-12-26 → 27)

The first episode after a gap of about ten weeks, the first with a drawn
character, and the first uploaded by the `upload` skill's steps. Decisions
and their reasons: `episodes/007-static-electricity/checkpoints.md`.

- **The look took longer than the story.** Topic, script and take passed at
  once; the picture went through a 3D clay test, 2D stills and three
  image-model mockups before "poster" was picked. What decided it was seeing
  pictures side by side, then a moving test clip. Settle a new look that way
  before the storyboard, not after.
- **A formula can't act.** The formula-driven walk looked awkward. What worked
  was planned steps with the feet pinned, springs for hair and cloth, and one
  drawn key pose per few seconds, made with the image model and used only as
  a reference. Final art stays code.
- **Hands need a reference and a reviewer.** Two redraws passed every check
  while a left hand sat on a right arm; the human saw it. QA checks facts,
  timing and layout, not anatomy. A second reviewer that looks only at the
  drawing found it unprompted, so it ran beside QA from then on. The code now
  refuses a right hand on the far arm.
- **Rich movement, simple art, two peaks.** With everything moving at once the
  explanation lost its lead. Two strong moments (the first zap, the relief at
  the end) and calm in between kept the acting and gave it back.
- **Cost:** eight QA rounds and three full cuts kept for comparison; the
  movement rework came after QA had already passed the film. Next time, judge
  movement on one finished shot before building the rest.
- **Limits:** agents judged stills and measurements only. Playback and sound
  were the human's to check.
- **Upload:** done in the human's Chrome while finding out whether it could
  be automated. The agent uploaded the video as private before asking, which
  the skill now rules out with two separate yeses. The human caught that
  playlist and paid promotion were unset; both are now required in
  `publish.md`. Chrome tabs opened at the same moment swapped ids (fixed in
  the `chrome` skill the same day); the skill still checks the file name
  Studio shows before it types anything.
- **Open:** whether the poster look and the drawing reviewer become the
  channel's default. Decide with the audience numbers against 001–006.

### Episode 008, warm and cool breath (2026-12-27 → 30)

An easy, familiar question after 007, by the human's choice. Two script
variants, four takes, four QA rounds, 43.40 s.

- **A mockup of the whole scene comes before the first finished shot.** Only
  the hand and the mouths had references at first; the human asked whether the
  air did too. Two scene mockups settled it at once: air as counted grains,
  breath orange and room blue.
- **A character drawn small doesn't survive a close-up.** 007's head looked
  ugly at this size, and the human named the hair as the reason. The first
  redesign mockups had kept the hair; a sheet with only the hairstyle changed
  got a pick in one message. Ask which part is wrong before redrawing.
- **The hand was the last thing to fall.** Three drawing reviews and three QA
  rounds passed it, and the human found it awkward at the final check. What
  was wrong was mostly the black palm lines: skin creases go in a slightly
  darker skin tone, and dark lines are for gaps between fingers. Put a hand
  that fills a third of the frame in front of the human at the first look.
- **A finished shot shown early paid off,** and so did the separate drawing
  reviewer (11 findings, then 8, then none).
- **A word the take blurs is a script note.** "방 공기" was transcribed as
  "반공기" in both takes; "주변 공기" fixed it in one retake.
- **A note sent to a working agent lands after its report.** Production
  reported, the render was committed and QA started, and only then did it act
  on the fainter-lines note and replace the render under QA. Wait for the
  answer to every note before starting QA.
- **Upload:** the first run of the `upload` script end to end. It stopped
  three times, each safely and without a duplicate: Studio's menus don't open
  in a background tab, the wait after creating the playlist never ended, and
  the check after going public read the page too early. The last two are fixed;
  the first is now in the skill.
