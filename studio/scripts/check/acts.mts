// Whether a cue does anything on a full-frame picture. There, breathing, a walk
// and the camera change pixels on nearly every frame, so a change after a cue
// says nothing about the cue. Each one is taken out instead, and the shot drawn
// without it is compared with the shot as it is, on the same frame.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderStills } from "../probe.mts";

type Cue = { target: string; action: string; frame?: number; params?: { cut?: boolean } };
type Beats = { beats: { id: string; cues: Cue[] }[] };
// One cue, or the exit and entrance that make one cut.
export type Act = { beat: number; cues: number[]; frame: number; what: string };

export const actsOf = (storyboard: Beats, cues: Beats, isFull: (id: string) => boolean): Act[] =>
  storyboard.beats.flatMap((b, beat) => {
    const acts: Act[] = [];
    const cuts = new Map<number, Act>();
    b.cues.forEach((c, i) => {
      if (!isFull(c.target)) return;
      const frame = cues.beats[beat].cues[i].frame!;
      const what = `${c.target}.${c.action}`;
      const cut = c.params?.cut ? cuts.get(frame) : undefined;
      if (cut) {
        cut.cues.push(i);
        cut.what += ` + ${what}`;
        return;
      }
      const act = { beat, cues: [i], frame, what };
      acts.push(act);
      if (c.params?.cut) cuts.set(frame, act);
    });
    return acts;
  });

export const without = <T extends Beats>(of: T, act: Act): T => ({
  ...of,
  beats: of.beats.map((b, i) => (i === act.beat ? { ...b, cues: b.cues.filter((_, k) => !act.cues.includes(k)) } : b)),
});

type Opts = {
  serveUrl: string;
  id: string;
  storyboard: Beats;
  cues: Beats & { durationInFrames: number };
  width: number;
  rows: [top: number, bottom: number]; // the visual zone
  level: number; // a pixel changed by more than this...
  pixels: number; // ...in more of them than this is a visible change
};

// For each act, the first of its `frames` on which the picture visibly differs
// from the one without it, or null.
export const firstDifference = async (acts: { act: Act; frames: number[] }[], o: Opts): Promise<(number | null)[]> => {
  const dir = mkdtempSync(join(tmpdir(), "check-acts-"));
  const props = (storyboard: Beats, cues: Beats) => ({ showSafeArea: false, storyboard, cues });
  const gray = (path: string) =>
    execFileSync("ffmpeg", ["-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "gray", "-"], { maxBuffer: 1 << 28 }).subarray(
      o.rows[0] * o.width,
      (o.rows[1] + 1) * o.width,
    );
  try {
    const asIs = [...new Set(acts.flatMap((a) => a.frames))];
    await renderStills({
      serveUrl: o.serveUrl,
      id: o.id,
      stills: [
        ...asIs.map((frame) => ({ frame, path: join(dir, `f${frame}.png`), inputProps: props(o.storyboard, o.cues) })),
        ...acts.flatMap(({ act, frames }, k) => {
          const inputProps = props(without(o.storyboard, act), without(o.cues, act));
          return frames.map((frame) => ({ frame, path: join(dir, `a${k}-${frame}.png`), inputProps }));
        }),
      ],
    });
    const whole = new Map<number, Uint8Array>();
    return acts.map(({ frames }, k) => {
      for (const f of frames) {
        if (!whole.has(f)) whole.set(f, gray(join(dir, `f${f}.png`)));
        const [a, b] = [whole.get(f)!, gray(join(dir, `a${k}-${f}.png`))];
        let n = 0;
        for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > o.level) n++;
        if (n > o.pixels) return f;
      }
      return null;
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
