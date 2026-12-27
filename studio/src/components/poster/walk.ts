import { bodyPoints, BUILD, FOREARM, GROUND, Pose, shoulders, UPPER_ARM } from "./child";
import { add, mul, P, turn } from "./kit";
import { ANKLE, BALL, SHOE } from "./shoe";

// The walk, from posed drawings. DRAWINGS is the cycle: six a step, each set by
// eye; between them every number runs through the drawings on its own curve,
// on every frame. Nothing here is a sine. STOP is how it ends. Frames are at
// 30 fps.

export const STEP_F = 14; // frames a step
export const STRIDE = 268;
const FWD = 97; // how far ahead of the hips a heel lands
const SH = SHOE * BUILD.shoe;
const BALL_AT = BALL * SH;
const ANK: P = mul(ANKLE, BUILD.shoe);

type Foot =
  | number // on the rug: the shoe's angle. Toe up it stands on its heel, heel up on its ball
  | { at: P; deg: number; toe?: number }; // in the air: the ankle, [ahead of the hips, over the rug]
type Arm = [upper: number, fore: number, hand: number]; // degrees from hanging, forward +; the hand's own flop
type Drawing = {
  name: string;
  t: number; // frames into the cycle, and so how long the drawing before it stands
  x: number; // the hips' travel
  hip: number;
  bend: number; // the chest forward of the hips, px
  lean: number;
  squash: number;
  head: [x: number, y: number, deg: number]; // against the body, + down
  hair: [lag: number, lift: number];
  near: Foot;
  far: Foot;
  armN: Arm;
  armF: Arm;
  twist: number; // the near shoulder comes forward, the far one goes back
  hips: number; // the same for the hips
};
// prettier-ignore
const DRAWINGS: Drawing[] = [
  // the near foot lands
  { name: "contact", t: 0,  x: 0,   hip: 285, bend: 1, lean: 7,  squash: 1,    head: [0, -3, -2],  hair: [-6, 0.1],   near: -24, far: 46, armN: [-58, -40, 0],   armF: [54, 90, -8],   twist: -6, hips: 12 },
  { name: "down",    t: 3,  x: 33,  hip: 249, bend: 7, lean: 14, squash: 0.92, head: [5, -10, 3],  hair: [4, 0.4],    near: 0,   far: 66, armN: [-56, -58, 14],  armF: [50, 106, -20], twist: -6, hips: 11 },
  { name: "rise",    t: 5,  x: 70,  hip: 269, bend: 6, lean: 12, squash: 0.95, head: [6, 8, 7],    hair: [8, 0.32],   near: 0,   far: { at: [-92, 102], deg: 66, toe: 14 }, armN: [-42, -48, 16], armF: [36, 88, -16], twist: 4, hips: 6 },
  { name: "passing", t: 7,  x: 110, hip: 292, bend: -2, lean: 6,  squash: 1.01, head: [1, 8, 2],    hair: [-4, 0.05],  near: 0,   far: { at: [-14, 116], deg: 38, toe: 0 },  armN: [-16, -16, 12], armF: [8, 50, -4],    twist: 18, hips: -2 },
  { name: "up",      t: 10, x: 171, hip: 301, bend: -8, lean: 2,  squash: 1.05, head: [-4, 1, -5],  hair: [-9, 0],    near: 18,  far: { at: [60, 120], deg: 10, toe: 0 },   armN: [22, 32, 0],    armF: [-40, -24, 10], twist: 38, hips: -9 },
  { name: "reach",   t: 12, x: 221, hip: 295, bend: -5, lean: 4,  squash: 1.03, head: [-4, -4, -6], hair: [-10, 0.03], near: 33,  far: { at: [110, 74], deg: -18, toe: -8 }, armN: [50, 70, -8],   armF: [-66, -58, 6],  twist: 58, hips: -12 },
  // the far foot lands
  { name: "contact", t: 14, x: 268, hip: 291, bend: 1, lean: 7,  squash: 1,    head: [0, -3, -1],  hair: [-5, 0.1],   near: 46,  far: -24, armN: [60, 84, -8],  armF: [-76, -72, 0],  twist: 66, hips: -12 },
  { name: "down",    t: 17, x: 301, hip: 253, bend: 6, lean: 13, squash: 0.93, head: [5, -9, 4],   hair: [5, 0.36],    near: 66,  far: 0,   armN: [56, 102, -20], armF: [-74, -88, 14], twist: 66, hips: -11 },
  { name: "rise",    t: 19, x: 338, hip: 270, bend: 5, lean: 11, squash: 0.96, head: [6, 7, 8],    hair: [8, 0.28],    near: { at: [-92, 100], deg: 66, toe: 14 }, far: 0,  armN: [40, 88, -16], armF: [-52, -62, 16], twist: 50, hips: -6 },
  { name: "passing", t: 21, x: 378, hip: 291, bend: -2, lean: 5,  squash: 1.01, head: [1, 7, 4],    hair: [-3, 0.05],  near: { at: [-14, 118], deg: 38, toe: 0 },  far: 0,  armN: [10, 48, -4],  armF: [2, 16, 6],     twist: 25, hips: 2 },
  { name: "up",      t: 24, x: 439, hip: 303, bend: -9, lean: 1,  squash: 1.06, head: [-4, 1, -3],  hair: [-8, 0],    near: { at: [62, 124], deg: 10, toe: 0 },  far: 18, armN: [-32, -16, 10], armF: [24, 38, 0],    twist: 6,  hips: 9 },
  { name: "reach",   t: 26, x: 489, hip: 295, bend: -5, lean: 4,  squash: 1.03, head: [-4, -4, -5], hair: [-10, 0.03], near: { at: [110, 74], deg: -18, toe: -8 }, far: 33, armN: [-52, -34, 6], armF: [42, 70, -6],   twist: -3, hips: 12 },
];
// How the walk ends: these follow a "contact" of the near foot in place of the
// cycle. `t` and `x` count from that contact. The far foot comes down beside the
// near one, the body goes a little too far and rocks back.
export const BESIDE = 56; // the far heel, ahead of the near one: the hook's stance
// prettier-ignore
const STOP: Drawing[] = [
  { name: "down",    t: 3,  x: 34,  hip: 248, bend: 7,  lean: 13, squash: 0.92, head: [5, -9, 3],  hair: [4, 0.4],    near: 0, far: 66, armN: [-54, -54, 12], armF: [48, 98, -16], twist: -4, hips: 11 },
  { name: "rise",    t: 6,  x: 72,  hip: 264, bend: 5,  lean: 9,  squash: 0.96, head: [5, 6, 6],   hair: [7, 0.28],   near: 0, far: { at: [-76, 88], deg: 56, toe: 10 }, armN: [-36, -40, 14], armF: [34, 78, -12], twist: 4, hips: 6 },
  { name: "passing", t: 10, x: 104, hip: 285, bend: 0,  lean: 5,  squash: 1,    head: [2, 5, 2],   hair: [0, 0.05],   near: 0, far: { at: [6, 82], deg: 16, toe: 0 },  armN: [-14, -8, 10],  armF: [12, 42, 0],   twist: 12, hips: 0 },
  { name: "land",    t: 15, x: 130, hip: 287, bend: -2, lean: 3,  squash: 1.01, head: [-1, 1, -2], hair: [-7, 0],     near: 0, far: 0,  armN: [10, 24, 0],    armF: [-10, 8, 6],   twist: 20, hips: -4 },
  { name: "over",    t: 19, x: 139, hip: 281, bend: 4,  lean: 6,  squash: 0.97, head: [3, 0, 3],   hair: [6, 0.14],   near: 0, far: 0,  armN: [14, 40, -6],   armF: [-2, 18, 0],   twist: 22, hips: -4 },
  { name: "stand",   t: 26, x: 131, hip: 286, bend: 0,  lean: 3,  squash: 1,    head: [0, 1, 1],   hair: [-2, 0.04],  near: 0, far: 0,  armN: [4, 38, -2],    armF: [2, 16, 4],    twist: 20, hips: -4 },
  { name: "settled", t: 36, x: 132, hip: 285, bend: 1,  lean: 3,  squash: 1,    head: [1, 1, 2],   hair: [0, 0.03],   near: 0, far: 0,  armN: [4, 42, -4],    armF: [2, 14, 2],    twist: 20, hips: -4 },
];
const n = DRAWINGS.length;
const CYCLE = 2 * STEP_F;
const wrap = (j: number) => ((j % n) + n) % n;
const lap = (j: number) => Math.floor(j / n);

// Drawing j, with its time and travel counted from the start. `stop` is the
// landing the child stops on (an even one, a near foot's); without it the walk
// goes on for ever.
const rowAt = (j: number, stop = Infinity): Drawing => {
  const c0 = (stop / 2) * n; // the last drawing taken from the cycle
  if (j <= c0) { const d = DRAWINGS[wrap(j)]; return { ...d, t: d.t + lap(j) * CYCLE, x: d.x + lap(j) * 2 * STRIDE }; }
  const past = j - c0 - 1;
  const d = STOP[Math.min(past, STOP.length - 1)];
  return { ...d, t: d.t + stop * STEP_F + Math.max(0, past - STOP.length + 1) * 10, x: d.x + stop * STRIDE };
};
const time = (j: number, stop?: number) => rowAt(j, stop).t;

// A curve through the drawings that never overshoots one: it eases at the
// extremes and runs on through everything else.
const slope = (d0: number, d1: number, h0: number, h1: number) => {
  if (d0 * d1 <= 0) return 0;
  const [w0, w1] = [2 * h1 + h0, h1 + 2 * h0];
  return (w0 + w1) / (w0 / d0 + w1 / d1);
};
const through = (at: (j: number) => number, j: number, f: number, stop?: number) => {
  const [t0, t1, t2, t3] = [time(j - 1, stop), time(j, stop), time(j + 1, stop), time(j + 2, stop)];
  const [v0, v1, v2, v3] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
  const d = [(v1 - v0) / (t1 - t0), (v2 - v1) / (t2 - t1), (v3 - v2) / (t3 - t2)];
  const h = t2 - t1;
  const [m1, m2] = [slope(d[0], d[1], t1 - t0, h) * h, slope(d[1], d[2], h, t3 - t2) * h];
  const u = (f - t1) / h;
  return v1 * (1 + 2 * u) * (1 - u) ** 2 + m1 * u * (1 - u) ** 2 + v2 * u * u * (3 - 2 * u) - m2 * u * u * (1 - u);
};

// ---------------------------------------------------------------- feet

// `k` counts landings: even ones are the near foot's, odd ones the far foot's.
const LAND = { near: 0, far: 6 };
const LIFT = 7; // drawings from a foot's landing to the one it leaves on
const LIFT_AT = time(LIFT) / STEP_F; // steps
const heelX = (k: number, stop = Infinity) => (k > stop ? STRIDE * stop + FWD + BESIDE : STRIDE * k + FWD);
const groundOf = (side: Side) => (side === "near" ? GROUND.n : GROUND.f);
type Side = "near" | "far";
type Shoe = { heel: P; deg: number; toe: number };
// Standing, only the angle moves it: it turns on its heel or on its ball, so it
// can't slide, whatever the curve does.
const stand = (k: number, side: Side, deg: number, stop?: number): Shoe => {
  const H: P = [heelX(k, stop), groundOf(side)];
  if (deg <= 0) return { heel: H, deg, toe: 0 };
  const r = turn([BALL_AT, 0], deg);
  return { heel: [H[0] + BALL_AT - r[0], H[1] - r[1]], deg, toe: deg };
};
// The landing a foot stands on at drawing j. After the stop there are two: the
// near foot's, and the far one's when it has come down beside it.
const landing = (j: number, side: Side, stop = Infinity) => {
  const c0 = (stop / 2) * n;
  if (j > c0) return side === "near" ? stop : typeof rowAt(j, stop).far === "number" && j > c0 + 1 ? stop + 1 : stop - 1;
  return 2 * Math.floor((j - LAND[side]) / n) + (side === "near" ? 0 : 1);
};
const down = (j: number, side: Side, stop?: number) => typeof rowAt(j, stop)[side] === "number";
const ankleKey = (j: number, side: Side, stop?: number): P => {
  const d = rowAt(j, stop);
  const f = d[side];
  if (typeof f === "number") return add(stand(landing(j, side, stop), side, f, stop).heel, turn(ANK, f));
  return [d.x + f.at[0], groundOf(side) - f.at[1]];
};
const degKey = (j: number, side: Side, stop?: number) => { const f = rowAt(j, stop)[side]; return typeof f === "number" ? f : f.deg; };
const toeKey = (j: number, side: Side, stop?: number) => { const f = rowAt(j, stop)[side]; return typeof f === "number" ? Math.max(0, f) : (f.toe ?? 0); };

export const footAt = (f: number, side: Side, stop?: number) => {
  const j = drawingAt(f, stop);
  const deg = through((i) => degKey(i, side, stop), j, f, stop);
  const k = landing(j, side, stop);
  // on the rug between two drawings that both have it there, on the same spot
  const planted = down(j, side, stop) && ((down(j + 1, side, stop) && landing(j + 1, side, stop) === k) || f === time(j, stop));
  if (planted) return { ...stand(k, side, deg, stop), k, planted };
  const a: P = [through((i) => ankleKey(i, side, stop)[0], j, f, stop), through((i) => ankleKey(i, side, stop)[1], j, f, stop)];
  const o = turn(ANK, deg);
  return { heel: [a[0] - o[0], a[1] - o[1]] as P, deg, toe: through((i) => toeKey(i, side, stop), j, f, stop), k, planted };
};

// ---------------------------------------------------------------- the pose

// The drawing showing at frame f.
const drawingAt = (f: number, stop?: number) => {
  let j = Math.floor(f / CYCLE) * n;
  if (stop !== undefined) j = Math.min(j, (stop / 2) * n);
  while (time(j + 1, stop) <= f + 1e-6) j++;
  return j;
};

const dir = (deg: number): P => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
// `stop`: the landing to stop on, an even number (see rowAt).
export const walkPose = (s: number, blink: boolean, stop?: number): Pose => {
  const f = s * STEP_F;
  // `late`, frames: loose things run behind the body, each by its own amount, so
  // the figure never eases into a drawing all at once
  const ch = (g: (d: Drawing) => number, late = 0) => through((i) => g(rowAt(i, stop)), drawingAt(f - late, stop), f - late, stop);
  const pose: Pose = {
    at: [ch((d) => d.x), 0],
    hip: ch((d) => d.hip),
    bend: ch((d) => d.bend, 0.6),
    lean: ch((d) => d.lean, 0.3),
    squash: ch((d) => d.squash),
    head: { off: [ch((d) => d.head[0], 0.5), ch((d) => d.head[1], 0.5)], deg: ch((d) => d.head[2], 1) - 2 },
    footN: footAt(f, "near", stop),
    footF: footAt(f, "far", stop),
    handN: { wrist: [0, 0], deg: 0 },
    handF: { wrist: [0, 0], deg: 0 },
    open: 1,
    twist: ch((d) => d.twist, 0.4),
    hips: ch((d) => d.hips),
    hold: "fist",
    curl: 0,
    mouth: 0,
    eye: blink ? 0 : 1,
    brow: 0.15,
    rise: ch((d) => d.hair[1], 1),
    hairLag: ch((d) => d.hair[0], 1),
  };
  const { up } = bodyPoints(pose);
  const sh = shoulders(pose);
  const hand = (from: P, arm: (d: Drawing) => Arm) => {
    const [a, b, flop] = [ch((d) => arm(d)[0]), ch((d) => arm(d)[1], 0.8), ch((d) => arm(d)[2], 1.6)];
    const w = add(add(from, mul(dir(a), UPPER_ARM * BUILD.arm)), mul(dir(b), FOREARM * BUILD.arm));
    return { wrist: w, deg: 90 - b + flop };
  };
  return { ...pose, handN: hand(up(...sh.n), (d) => d.armN), handF: hand(up(...sh.f), (d) => d.armF) };
};

// Every lift-off up to s, oldest first: where the foot stood, and when it left.
export const lifts = (s: number, from: number, stop = Infinity) => {
  const out: { at: P; s: number; near: boolean; k: number }[] = [];
  for (let k = Math.ceil(from - LIFT_AT); k < stop && k + LIFT_AT <= s + 1e-6; k++) {
    const near = ((k % 2) + 2) % 2 === 0;
    out.push({ at: [heelX(k) + 4, near ? GROUND.n + 5 : GROUND.f + 3], s: k + LIFT_AT, near, k });
  }
  return out;
};
