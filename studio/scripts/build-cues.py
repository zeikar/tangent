"""Turns the approved narration take into the episode's narration.mp3,
words.json and cues.json.

usage: python3 studio/scripts/build-cues.py episodes/<slug>

The take is narration.json's `source` (e.g. take1@1.08.wav), with its word
timings in the matching .words.json (align.py's output, e.g.
take1@1.08.words.json). That file stays in the episode folder (committed), so
the build reruns without re-aligning.

- Trims the take's leading silence to LEAD seconds and ends the audio the last
  beat's pauseAfter seconds after its speech ends.
- Inserts each beat's pauseAfter as digital silence in the gap between the
  beat's last word and the next beat's first word.
- Writes narration.mp3 as the video's audio master: the take on both stereo
  channels, with one gain so it measures checks.loudness in theme.ts (target
  integrated LUFS, true peak at most maxTruePeak; gain only, so timestamps
  stay valid). Copies it to
  studio/public/episodes/<slug>/, where the composition loads it.
- Writes words.json (align.py format, shifted into narration.mp3's timeline)
  and cues.json: per beat startFrame / endFrame (inclusive) / pauseFrame, and
  the frame of every caption and cue anchor (plus untilFrame, for a cue or a
  caption with `until`), in storyboard order. Frames at the fps in
  studio/src/style/theme.ts. cues.json also
  records storyboard.json's SHA-256, the take, and its word timings' SHA-256;
  render.mts, beat-stills.mts and check-render.mts refuse a cues.json built
  from another storyboard or take (scripts/cues-fresh.mts).
- Nothing is written until every anchor resolves, and narration.mp3 is copied
  to studio/public/ only from the episode's own folder, so a scratch copy
  never replaces the narration the Studio plays.

Where speech ends is measured, not taken from the aligner (its word ends run
early): the start of the first run of SILENCE_RUN seconds below SILENCE_DB
after the beat's last word starts; a take already quiet at its end counts as
silent after it. That point is also the beat's {"pause": true} anchor.
"""
import array
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave

LEAD = 0.1  # seconds of silence kept before the first word
SILENCE_DB = -45.0  # dBFS RMS in HOP windows
SILENCE_RUN = 0.15  # seconds; longer than a stop-consonant closure
HOP = 0.01
DUAL_MONO = "pan=stereo|c0=c0|c1=c0"

ep = sys.argv[1]
studio = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
theme = open(os.path.join(studio, "src/style/theme.ts"), encoding="utf-8").read()
FPS = int(re.search(r"VIDEO = \{[^}]*fps: (\d+)", theme).group(1))
# YouTube turns louder audio down, quieter audio stays quiet.
_loud = re.search(r"loudness: \{ target: (-?[\d.]+), tolerance: [\d.]+, maxTruePeak: (-?[\d.]+) \}", theme)
TARGET_LUFS, MAX_TRUE_PEAK = float(_loud.group(1)), float(_loud.group(2))  # LUFS, dBTP

sb_bytes = open(os.path.join(ep, "storyboard.json"), "rb").read()
sb = json.loads(sb_bytes)
source = json.load(open(os.path.join(ep, "narration.json"), encoding="utf-8"))["source"]
if not source.endswith(".wav"):
    sys.exit("narration.json: source must name a take's .wav")
take_path = os.path.join(ep, source)
words_name = source.removesuffix(".wav") + ".words.json"
words_bytes = open(os.path.join(ep, words_name), "rb").read()
aligned = json.loads(words_bytes)

with wave.open(take_path) as w:
    if w.getnchannels() != 1 or w.getsampwidth() != 2:
        sys.exit("expected 16-bit mono wav")
    rate = w.getframerate()
    samples = array.array("h", w.readframes(w.getnframes()))
if sys.byteorder != "little":
    samples.byteswap()

# RMS level per HOP window, in dBFS.
hop = int(rate * HOP)
levels = []
for i in range(0, len(samples), hop):
    chunk = samples[i : i + hop]
    rms = math.sqrt(sum(s * s for s in chunk) / len(chunk)) / 32768
    levels.append(20 * math.log10(rms) if rms > 0 else -120.0)
# A take can end on the last word's tail: past its end is silence too. One that
# ends while still loud was cut off, and fails below.
if levels[-1] < SILENCE_DB:
    levels += [-120.0] * math.ceil(SILENCE_RUN / HOP)


def speech_end(after, before):
    """Start of the first silent run after `after` (seconds) that ends before
    `before`, or None if speech runs straight on."""
    run = math.ceil(SILENCE_RUN / HOP)
    i = int(after / HOP)
    quiet = 0
    while i < len(levels) and i * HOP < before:
        quiet = quiet + 1 if levels[i] < SILENCE_DB else 0
        if quiet == run:
            return (i - run + 1) * HOP
        i += 1
    return None


def loudness(path, af):
    """(integrated LUFS, true peak dBTP) of `path` after filter `af`."""
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"{af},ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    summary = err[err.rindex("Summary:"):]
    return (float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1)),
            float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summary).group(1)))


def strip(word):
    return re.sub(r"[^\w가-힣]", "", word)


# Split the aligned words into beats.
beat_words = []
pos = 0
for b in sb["beats"]:
    n = len(b["readAloud"].split())
    beat_words.append(aligned[pos : pos + n])
    pos += n
if pos != len(aligned) or [w["word"] for bw in beat_words for w in bw] != [
    w for b in sb["beats"] for w in b["readAloud"].split()
]:
    sys.exit(f"{words_name} does not match the storyboard's readAloud")

onset = next(i * HOP for i, lv in enumerate(levels) if lv >= SILENCE_DB)
trim = max(0.0, min(onset, aligned[0]["start"]) - LEAD)

# Speech end per beat and the insertion point in the gap after it (take time).
ends, inserts = [], []  # inserts: (take time, seconds of silence)
for k, bw in enumerate(beat_words):
    nxt = beat_words[k + 1][0]["start"] if k + 1 < len(beat_words) else math.inf
    end = speech_end(bw[-1]["start"], nxt)
    pause = sb["beats"][k]["pauseAfter"]
    if end is None:
        if k + 1 == len(beat_words):
            sys.exit(f"{sb['beats'][k]['id']}: the take ends while still sounding; cut off?")
        if pause > 0:
            sys.exit(f"{sb['beats'][k]['id']}: no {SILENCE_RUN}s silence after its last word to put the pause in")
        end = nxt  # joined straight onto the next beat
    ends.append(end)
    if k + 1 < len(beat_words) and pause > 0:
        # Inside the measured silent run, so no breath or word tail is split.
        inserts.append((end + SILENCE_RUN / 2, pause))
last_pause = sb["beats"][-1]["pauseAfter"]
total = round((ends[-1] + last_pause - trim) + sum(p for _, p in inserts), 6)
n_frames = math.ceil(total * FPS - 1e-6)


def out_time(t):
    """Take time -> narration time."""
    return t - trim + sum(p for at, p in inserts if at <= t)


def frame(t):
    return round(out_time(t) * FPS)


def resolve(anchor, k):
    if anchor.get("pause"):
        return {"pause": True, "frame": frame(ends[k])}
    word, nth = anchor["word"], anchor.get("nth", 1)
    hits = [w for w in beat_words[k] if strip(w["word"]) == word]
    if len(hits) < nth:
        sys.exit(f"{sb['beats'][k]['id']}: anchor {word!r} nth {nth} not found")
    return {"word": word, "frame": frame(hits[nth - 1]["start"])}


beats = []
for k, b in enumerate(sb["beats"]):
    start = 0 if k == 0 else frame(beat_words[k][0]["start"])
    cues = []
    for c in b["cues"]:
        cue = {"target": c["target"], "action": c["action"], **resolve(c["at"], k)}
        if "until" in c:
            cue["untilFrame"] = resolve(c["until"], k)["frame"]
        cues.append(cue)
    beats.append({
        "id": b["id"],
        "startFrame": start,
        "pauseFrame": frame(ends[k]),
        "captions": [
            {**resolve(c["at"], k), **({"untilFrame": resolve(c["until"], k)["frame"]} if "until" in c else {})}
            for c in b["captions"]
        ],
        "cues": cues,
    })
for k, b in enumerate(beats):
    b["endFrame"] = beats[k + 1]["startFrame"] - 1 if k + 1 < len(beats) else n_frames - 1
    b_keys = ["id", "startFrame", "endFrame", "pauseFrame", "captions", "cues"]
    beats[k] = {key: b[key] for key in b_keys}

# Build the narration: trim, insert silences, cut or pad to n_frames.
out = array.array("h")
cursor = int(round(trim * rate))
for at, pause in inserts:
    cut = int(round(at * rate))
    out.extend(samples[cursor:cut])
    out.extend([0] * int(round(pause * rate)))
    cursor = cut
out.extend(samples[cursor:])
want = int(round(n_frames / FPS * rate))
del out[want:]
out.extend([0] * (want - len(out)))
if sys.byteorder != "little":
    out.byteswap()
with tempfile.TemporaryDirectory(dir=ep) as tmp:
    wav_path = os.path.join(tmp, "narration.wav")
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(out.tobytes())
    lufs, peak = loudness(wav_path, DUAL_MONO)
    gain = TARGET_LUFS - lufs
    if peak + gain > MAX_TRUE_PEAK:
        gain = MAX_TRUE_PEAK - peak
        print(f"WARNING: true peak limits the gain; narration will be {lufs + gain:.1f} LUFS, "
              f"not {TARGET_LUFS}", file=sys.stderr)
    mp3_path = os.path.join(tmp, "narration.mp3")
    while True:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", wav_path, "-af", f"{DUAL_MONO},volume={gain:.2f}dB",
             "-codec:a", "libmp3lame", "-q:a", "2", mp3_path],
            check=True,
        )
        # The encoder can lift a peak a little: turn the gain down by as much.
        over = loudness(mp3_path, "anull")[1] - MAX_TRUE_PEAK
        if over <= 0:
            break
        gain -= over + 0.05
    os.replace(mp3_path, os.path.join(ep, "narration.mp3"))

shifted = [
    {"word": w["word"], "start": round(out_time(w["start"]), 3), "end": round(out_time(w["end"]), 3)}
    for w in aligned
]
with open(os.path.join(ep, "words.json"), "w", encoding="utf-8") as f:
    json.dump(shifted, f, ensure_ascii=False, indent=1)

with open(os.path.join(ep, "cues.json"), "w", encoding="utf-8") as f:
    json.dump({"storyboardSha256": hashlib.sha256(sb_bytes).hexdigest(),
               "narrationSource": source, "takeWordsSha256": hashlib.sha256(words_bytes).hexdigest(),
               "fps": FPS, "durationInFrames": n_frames, "beats": beats}, f,
              ensure_ascii=False, indent=1)

slug = os.path.basename(os.path.abspath(ep))
if os.path.realpath(ep) == os.path.realpath(os.path.join(studio, "..", "episodes", slug)):
    public = os.path.join(studio, "public", "episodes", slug)
    os.makedirs(public, exist_ok=True)
    shutil.copyfile(os.path.join(ep, "narration.mp3"), os.path.join(public, "narration.mp3"))
else:
    print(f"{ep} is not the repo's episodes/{slug}: narration.mp3 not copied to studio/public/")

lufs_out, peak_out = loudness(os.path.join(ep, "narration.mp3"), "anull")
print(f"trimmed {trim:.3f}s lead; inserted {[p for _, p in inserts]}; "
      f"narration {n_frames} frames ({n_frames / FPS:.2f}s); "
      f"gain {gain:+.2f} dB -> {lufs_out:.1f} LUFS, true peak {peak_out:.1f} dBTP")
for k, b in enumerate(beats):
    gap = (beat_words[k + 1][0]["start"] - ends[k]) if k + 1 < len(beats) else None
    print(f"{b['id']}: frames {b['startFrame']}-{b['endFrame']}, speech ends {b['pauseFrame']}"
          + (f", natural gap {gap:.2f}s" if gap is not None else ""))
