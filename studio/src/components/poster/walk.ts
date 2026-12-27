import { K, perform, Performance, Plant, Score, scoreKit, Side, idle, world } from "./body";
import { blur, Key, mapT, read, Track } from "./motion";
import { SHAPES } from "./jointHand";
import { P } from "./kit";

// The walk to the door: planned footfall by footfall, no two alike, from
// frame 0 to a stop and the rest after it. World x 0 is where they stop.

export const STRIDE = 198; // world px: about what a step covers
export const WALK_N = 84; // frames until they stand
const LENGTH = 200; // frames worked out: the longest shot of it and some

// `x` the heel, in the rig's units; `go` how lively the step.
// prettier-ignore
const STEPS: { side: Side; t: number; x: number; lift: number; heel: number; go: number }[] = [
  { side: "f", t: -53,   x: -1322, lift: 30, heel: 1,    go: 1 },
  { side: "n", t: -39.5, x: -1136, lift: 32, heel: 1,    go: 0.95 },
  { side: "f", t: -26,   x: -952,  lift: 28, heel: 0.95, go: 1.05 },
  { side: "n", t: -12.5, x: -772,  lift: 34, heel: 1.05, go: 1.1 },
  { side: "f", t: 1,     x: -582,  lift: 28, heel: 0.95, go: 0.9 },
  { side: "n", t: 14,    x: -404,  lift: 42, heel: 1.15, go: 1.25 },
  { side: "f", t: 28.5,  x: -214,  lift: 28, heel: 0.9,  go: 0.85 },
  { side: "n", t: 42.5,  x: -32,   lift: 32, heel: 1,    go: 0.9 },
];
const BESIDE = { t: 57.5, x: 22, lift: 30, heel: 0.2 }; // the last step, the far foot's
const LEAVES = 3.3; // frames after the other foot's landing

const plantsOf = (side: Side): Plant[] => {
  const all = STEPS.map((s, i) => {
    const off = (STEPS[i + 1]?.t ?? Infinity) + LEAVES;
    return { side: s.side, t: s.t, x: s.x, off, rise: s.t + (off - s.t) * 0.46, lift: s.lift, heel: s.heel, roll: 1 };
  });
  const stay = { off: 2e4, rise: 1e4, roll: 1 };
  const [last, before] = [all[all.length - 1], all[all.length - 2]];
  Object.assign(last, stay);
  before.off = BESIDE.t - 10.5;
  before.rise = before.t + (before.off - before.t) * 0.46;
  return [...all, { side: "f" as const, ...BESIDE, ...stay }].filter((q) => q.side === side);
};

const score = (): Score => {
  const { n, flat, keys, blinks, sum, grip } = scoreKit(LENGTH);
  const x: Key[] = [];
  const y: Key[] = [];
  const stride: Key[] = [];
  const arm: Record<Side, Key[]> = { n: [], f: [] };
  STEPS.forEach((s, i) => {
    const next = STEPS[i + 1];
    const len = i ? s.x - STEPS[i - 1].x : 186;
    const d = (next?.t ?? BESIDE.t) - s.t;
    x.push([s.t, s.x - 0.34 * len]);
    y.push([s.t, 224 - s.go], [s.t + 0.2 * d, 222 - 6 * s.go], [s.t + 0.5 * d, 233 + s.go], [s.t + 0.74 * d, 235 + 4 * s.go]);
    stride.push([s.t + 0.5, (s.side === "n" ? 1 : -1) * Math.min(1, len / 165)]);
    arm[s.side].push([s.t + 0.75, -43 * s.go - 3]);
    arm[s.side === "n" ? "f" : "n"].push([s.t + 0.75, 33 * s.go - 3]);
  });
  // The stop: they carry on a little over the feet, rock back and come to rest.
  x.push([51, -36], [58, 0], [64, 12], [75, 2], [88, 5], [LENGTH, 5]);
  y.push([58, 230], [63, 222], [72, 238], [82, 233], [94, 235], [LENGTH, 235]);
  stride.push([58, -0.25], [70, 0.05], [84, 0], [LENGTH, 0]);
  arm.n.push([58.5, 16], [67, -14], [78, 1], [90, -5], [LENGTH, -5]);
  arm.f.push([58.5, -16], [67, 8], [79, -7], [92, -2], [LENGTH, -2]);
  const rest = scoreKit(LENGTH).keys([[60, 0], [96, 1], [LENGTH, 1]]);
  const alive = idle(n, rest);
  const bend = keys([[-60, 40], [52, 38], [66, 26], [84, 14], [LENGTH, 14]]);
  const eye = keys([[-60, 1], [LENGTH, 1]]);
  return {
    frames: LENGTH,
    hipX: sum(keys(x, 1), alive.hipX), hipY: sum(keys(y, 0.75), alive.hipY),
    feet: { n: plantsOf("n"), f: plantsOf("f") },
    stride: keys(stride),
    beat: keys([[-60, 1], [56, 1], [74, 0], [LENGTH, 0]]),
    lean: sum(keys([[-60, 3], [4, 3], [16, 1.5], [28, 4], [44, 3], [52, 1], [61, 9], [71, -3], [82, 2.5], [94, 1], [LENGTH, 1]], 1.2), alive.lean),
    nod: sum(keys([[-60, 3], [6, 4], [18, 7], [30, 3], [44, 4], [56, 6], [63, -5], [74, 7], [86, 2], [98, 0], [112, 1], [126, 3], [LENGTH, 3]], 1.2), alive.nod),
    arms: { n: { upper: keys(arm.n), bend }, f: { upper: keys(arm.f), bend } },
    grips: { n: grip([[0, SHAPES.ease]]), f: grip([[0, SHAPES.ease]]) }, bow: flat(0),
    shrug: flat(0), twist: flat(0), turn: flat(0),
    rise: flat(0),
    swing: { much: 0.7 },
    face: {
      press: flat(0),
      eye: blinks([30, 97], eye), brow: keys([[-60, 0.1], [92, 0.1], [100, 0.5], [LENGTH, 0.4]]), o: flat(0),
      smile: keys([[-60, 0.7], [60, 0.7], [90, 0.2], [LENGTH, 0.2]]), joy: flat(0), look: keys([[-60, 0], [90, 0], [98, 0.8], [120, 0.7], [128, 0], [LENGTH, 0]]),
    },
  };
};

export type Walk = { body: Performance; mean: Track };
let solved: Walk | undefined;
export const theWalk = (): Walk => {
  if (solved) return solved;
  const body = perform(score());
  // Where they are at their average speed over a step.
  return (solved = { body, mean: blur(mapT((v) => v * K, body.hip[0]), 7) });
};
export const meanAt = (t: number) => read(theWalk().mean, t);

// Every lift-off up to frame t, oldest first: where the foot stood and when it
// left. Those before frame 0 don't count.
export const lifts = (t: number) =>
  [...plantsOf("n").map((q) => ({ ...q, side: "n" as const })), ...plantsOf("f").map((q) => ({ ...q, side: "f" as const }))]
    .filter((q) => q.off >= 0 && q.off <= t)
    .sort((a, b) => a.off - b.off)
    .map((q) => ({ at: world([q.x + 48, 0]) as P, t: q.off, side: q.side }));
