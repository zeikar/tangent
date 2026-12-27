import React from "react";
import { poster } from "../../style/theme";
import {
  ANK,
  BACK,
  BALL,
  K,
  Lock,
  LockName,
  LOCKS,
  Pose,
  Side,
  world,
} from "./body";
import { Cuff, handShapes, JointHand } from "./jointHand";
import { through } from "./motion";
import {
  add,
  clamp,
  cutOut,
  ellipse,
  flow,
  mixP,
  mul,
  P,
  unit,
  useSafeId,
} from "./kit";

// The channel's recurring child: messy dark mop, mustard sweater, blue jeans,
// off-white shoes. Flat colors, one rim, and nothing that doesn't move or mean
// something. How it stands and moves comes solved from body.ts, in its units
// (y up); every shape here is set in them and laid out in the world's.

const { color: c } = poster;

export const GROUND = { n: 7, f: -8 } as const; // the floor line each foot stands on, world px
// What the pose doesn't hold: which hands are drawn, and the light on the child.
export type Look = {
  key?: boolean; // in the far hand
  flash?: number; // 0..1 a spark's light on whatever faces the door
  lips?: Lips; // a mouth on the profile's outline, instead of the one on the cheek
};
// How much of each mouth it is; what is left to 1 is shut.
export type Lips = { hoo: number; haa: number };

const rot = (rad: number, [x, y]: P): P => [
  Math.cos(rad) * x - Math.sin(rad) * y,
  Math.sin(rad) * x + Math.cos(rad) * y,
];
type Coat = {
  d: string;
  fill: string;
  rim?: boolean | number; // a number: how strong
  edge?: string;
  see?: string;
};

// ---------------------------------------------------------------- limbs

// A sleeve or a trouser leg: a tube round a bent limb, its two sides with their
// own thickness, the bend itself rounded, the inside of it never crossing over.
const LEG = {
  front: through([
    [0, 27],
    [0.3, 27],
    [0.52, 25],
    [0.8, 20],
    [1, 20],
  ]),
  rear: through([
    [0, 29],
    [0.3, 27],
    [0.52, 24],
    [0.8, 22],
    [1, 21],
  ]),
};
const ARM = {
  front: through([
    [0, 26],
    [0.25, 29],
    [0.55, 27],
    [0.85, 24],
    [1, 22],
  ]),
  rear: through([
    [0, 27],
    [0.25, 28],
    [0.55, 30],
    [0.85, 27],
    [1, 24],
  ]),
};
const N = 20;
const limb = (
  a: P,
  k: P,
  b: P,
  r: number,
  w: typeof LEG,
  flare: number,
  from: number,
) => {
  const [u1, u2] = [unit(add(k, mul(a, -1))), unit(add(b, mul(k, -1)))];
  const [l1, l2] = [
    Math.hypot(k[0] - a[0], k[1] - a[1]),
    Math.hypot(b[0] - k[0], b[1] - k[1]),
  ];
  const [p1, p2] = [
    add(k, mul(u1, -Math.min(r, l1 * 0.9))),
    add(k, mul(u2, Math.min(r, l2 * 0.9))),
  ];
  const line: P[] = [];
  for (let i = 0; i < N; i++) line.push(mixP(a, p1, i / N));
  for (let i = 0; i < N; i++)
    line.push(mixP(mixP(p1, k, i / N), mixP(k, p2, i / N), i / N));
  for (let i = 0; i <= N; i++) line.push(mixP(p2, b, i / N));
  const seg = line
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const total = seg.reduce((x, y) => x + y, 0);
  const dirs = line.map((_, i) =>
    unit(
      add(
        line[Math.min(i + 1, line.length - 1)],
        mul(line[Math.max(i - 1, 0)], -1),
      ),
    ),
  );
  const [front, rear]: P[][] = [[], []];
  let s = 0;
  line.forEach((p, i) => {
    if (i > 0) s += seg[i - 1];
    const q = s / total;
    const [d0, d1] = [
      dirs[Math.max(i - 1, 0)],
      dirs[Math.min(i + 1, dirs.length - 1)],
    ];
    const step =
      seg[Math.max(i - 1, 0)] + seg[Math.min(i, seg.length - 1)] || 1;
    const bent = Math.asin(clamp(d0[0] * d1[1] - d0[1] * d1[0], -1, 1)) / step;
    const n: P = [-dirs[i][1], dirs[i][0]];
    const inside = (v: number) =>
      v > 0 ? v / (1 + (v * Math.abs(bent) * 1.05) ** 4) ** 0.25 : v;
    const [f, g] = [w.front(q), w.rear(q)];
    const out = clamp((q - from) / (1 - from)) ** 2 * flare;
    front.push(add(p, mul(n, (bent > 0 ? inside(f) : f) + out)));
    rear.push(add(p, mul(n, -(bent < 0 ? inside(g) : g) + out * 1.1)));
  });
  return [...front, ...rear.reverse()];
};

// ---------------------------------------------------------------- shoes and legs

const SOLE: P[] = [
  [0, 8],
  [2, 2],
  [9, 0],
  [30, 0],
  [68, 0],
  [90, 0],
  [99, 3],
  [103, 10],
  [99, 15],
  [66, 15],
  [30, 15],
  [4, 15],
];
const UPPER: P[] = [
  [3, 12],
  [4, 28],
  [9, 48],
  [30, 51],
  [50, 49],
  [60, 36],
  [80, 32],
  [96, 25],
  [101, 13],
  [66, 12],
  [30, 12],
];
const legCoats = (p: Pose, side: Side, dim: number): Coat[] => {
  const near = side === "n";
  const [hip, knee, ank] = [p.hipJoint[side], p.knee[side], p.ankle[side]];
  const [pitch, toe] = [p.pitch[side], p.toe[side]];
  const down = (q: P): P => [world(q)[0], world(q)[1] + GROUND[side]];
  const shoe = (pts: P[]) =>
    pts.map(([x, y]) => {
      const u = clamp((x - 56) / 22);
      const a = rot((toe - pitch) * u * u * (3 - 2 * u), [x - BALL, y]);
      return down(add(ank, rot(pitch, [BALL + a[0] - ANK[0], a[1] - ANK[1]])));
    });
  const shin = unit(add(ank, mul(knee, -1)));
  const seat: P = add(hip, [0, 14]);
  const tube = limb(
    seat,
    knee,
    add(ank, mul(shin, -(2 - p.cuffUp[side]))),
    34,
    LEG,
    p.cuff[side],
    0.66,
  ).map(down);
  const [x, y] = down(add(hip, [-1, 14]));
  return [
    { d: flow(shoe(UPPER)), fill: near ? c.white : c.shoeFar, rim: true },
    { d: flow(shoe(SOLE), 0.29), fill: near ? c.sole : c.soleFar },
    {
      d: cutOut(tube) + ellipse(x, y, 28 * K, 28 * K),
      fill: near ? c.denim : c.denimDeep,
      rim: 1 - dim,
    },
  ];
};

// ---------------------------------------------------------------- sweater

const sweaterCoat = (p: Pose): Coat => {
  const at = (o: P, x: number, y: number) => add(o, rot(-p.lean, [x, y]));
  const fat = clamp((BACK - p.back) * 0.55, -5, 9);
  const [hx, hy, ht] = p.hem;
  const [f, r] = [at(p.hip, 62, 4), at(p.hip, -62, 4)];
  const bow = p.bow;
  const pts: P[] = [
    at(p.chest, -34, 10),
    at(p.chest, 40, 10),
    at(p.chest, 60, -20),
    at(p.chest, 68 + fat + bow * 0.8, -70),
    add(at(p.hip, 68 + fat + bow, 44), [hx * 0.35, hy * 0.3]),
    add(f, [hx, hy + ht + 5]),
    add(f, [hx - 7, hy + ht - 4]),
    add(mixP(f, r, 0.5), [hx, hy - 5]),
    add(r, [hx + 7, hy - ht - 3]),
    add(r, [hx, hy - ht + 6]),
    add(at(p.hip, -68 - fat + bow * 0.9, 44), [hx * 0.35, hy * 0.3]),
    at(p.chest, -68 - fat + bow, -70),
    at(p.chest, -58, -20),
  ];
  return { d: flow(pts.map(world)), fill: c.amber, rim: true, edge: c.sleeve };
};
const COLLAR: P[] = [
  [-70, 6],
  [-62, 24],
  [-36, 25],
  [0, 20],
  [38, 24],
  [62, 24],
  [72, 4],
  [62, -18],
  [36, -26],
  [0, -30],
  [-36, -26],
  [-62, -14],
];
const collarCoat = (p: Pose): Coat => {
  const [x, y, r] = p.collar;
  const flat = 1 - 0.012 * y;
  return {
    d: flow(
      COLLAR.map(([a, b]) =>
        world(add(add(p.chest, [4 + x, 17 + y]), rot(r, [a, b * flat]))),
      ),
    ),
    fill: c.sleeve,
    edge: c.sleeveFar,
  };
};

// ---------------------------------------------------------------- arms

// The sleeve ends in an opening we look into a little, and the hand comes out
// of that.
const sleeveCoat = (p: Pose, side: Side): Coat & { cuff: Cuff } => {
  const [sh, el, wr] = [p.shoulder[side], p.elbow[side], p.wrist[side]];
  const [d, d0] = [unit(add(wr, mul(el, -1))), unit(add(el, mul(sh, -1)))];
  const n0: P = [-d0[1], d0[0]];
  const cap = Array.from({ length: 13 }, (_, i) => -1.5 + (3 * i) / 12).map(
    (t) =>
      add(sh, add(mul(d0, -26 * Math.cos(t)), mul(n0, 26.5 * Math.sin(t)))),
  );
  const tube = limb(sh, el, add(wr, d), 36, ARM, p.sleeve[side], 0.6);
  const [front, rear] = [
    tube.slice(0, tube.length / 2),
    tube.slice(tube.length / 2),
  ];
  const [f, r] = [front[front.length - 1], rear[0]];
  const [mid, half] = [mixP(f, r, 0.5), mul(add(f, mul(r, -1)), 0.5)];
  const arc = (k: number, deep: number, from: number, to: number, n: number) =>
    Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map(
      (t) =>
        add(mid, add(mul(half, k * Math.cos(t)), mul(d, deep * Math.sin(t)))),
    );
  const wide = mul(half, 5);
  return {
    d: cutOut(
      [
        ...cap,
        ...front,
        ...arc(1, 8.6, 0, Math.PI, 16).slice(1, -1),
        ...rear,
      ].map(world),
    ),
    fill: side === "n" ? c.sleeve : c.sleeveFar,
    rim: side === "f",
    cuff: {
      mouth: arc(0.94, 8.8, 0, 2 * Math.PI, 32)
        .slice(0, -1)
        .map(world),
      filled: arc(0.94, 4, 0, 2 * Math.PI, 32)
        .slice(0, -1)
        .map(world),
      reach: [
        add(mid, wide),
        add(add(mid, wide), mul(d, 260)),
        add(add(mid, mul(wide, -1)), mul(d, 260)),
        add(mid, mul(wide, -1)),
      ].map(world),
      beside: [1, -1].map((sg) =>
        [
          add(mid, mul(half, sg)),
          add(mid, mul(wide, sg)),
          add(add(mid, mul(wide, sg)), mul(d, -70)),
          add(add(mid, mul(half, sg)), mul(d, -70)),
        ].map(world),
      ),
    },
  };
};

// ---------------------------------------------------------------- head

// Drawn round the ear, 1.78 to a unit, on a trace of the first child.
const trace = (...pts: P[]) =>
  pts.map(([x, y]): P => [(x - 310) / 1.78, (615 - y) / 1.78]);
const FACE = trace(
  [300, 560],
  [400, 470],
  [505, 480],
  [522, 518],
  [530, 552],
  [553, 567],
  [566, 590],
  [556, 612],
  [541, 627],
  [547, 650],
  [544, 682],
  [527, 713],
  [498, 736],
  [460, 750],
  [380, 770],
  [308, 760],
  [302, 690],
);
// The same profile with a mouth in its outline, from under the nose to under the
// chin, point for point alike so that they morph: shut; lips pushed out into a
// small spout; the jaw dropped, a wide opening cut into the face.
// prettier-ignore
const LIPS = {
  shut: trace([545, 638], [549, 650], [553, 659], [552, 666], [548, 670], [540, 672], [534, 673], [532, 674], [535, 676], [541, 676], [549, 677], [551, 684], [546, 693], [538, 706], [519, 726], [500, 737], [460, 750]),
  hoo: trace([544, 636], [547, 650], [550, 663], [557, 673], [567, 676], [573, 681], [572, 688], [566, 691], [566, 699], [572, 702], [572, 709], [565, 714], [554, 715], [543, 720], [526, 738], [502, 748], [460, 756]),
  haa: trace([546, 640], [552, 652], [558, 662], [557, 670], [546, 674], [524, 678], [508, 690], [504, 704], [512, 716], [530, 722], [543, 730], [541, 739], [535, 749], [526, 758], [512, 767], [491, 775], [460, 780]),
};
const profile = ({ hoo, haa }: Lips): P[] => [
  ...FACE.slice(0, 8),
  ...LIPS.shut.map((p, i): P => add(mul(p, 1 - hoo - haa), add(mul(LIPS.hoo[i], hoo), mul(LIPS.haa[i], haa)))),
  ...FACE.slice(-3),
];
export const LIPS_AT: P = [149.5, -45]; // the opening's middle, at the front of the pushed-out lips, their rim included
const CORE = trace(
  [505, 487],
  [475, 480],
  [440, 490],
  [410, 518],
  [385, 568],
  [364, 622],
  [352, 647],
  [348, 610],
  [320, 640],
  [302, 668],
  [306, 700],
  [312, 745],
  [245, 742],
  [185, 680],
  [150, 620],
  [152, 545],
  [185, 440],
  [250, 352],
  [330, 335],
  [450, 340],
  [535, 372],
  [556, 402],
  [545, 480],
);
const EAR = trace(
  [267, 612],
  [274, 584],
  [298, 569],
  [328, 571],
  [348, 592],
  [352, 622],
  [346, 650],
  [330, 700],
  [304, 700],
  [299, 667],
  [278, 650],
);
const one = (x: number, y: number) => trace([x, y])[0];
// Each lock: its outline, where it grows and where it ends.
const HAIR: Record<LockName, { pts: P[]; root: P; tip: P }> = {
  top: {
    pts: trace(
      [335, 400],
      [331, 300],
      [337, 262],
      [338, 216],
      [352, 196],
      [376, 192],
      [402, 199],
      [425, 222],
      [443, 255],
      [451, 290],
      [440, 400],
    ),
    root: one(386, 330),
    tip: one(372, 192),
  },
  front: {
    pts: trace(
      [420, 370],
      [452, 318],
      [474, 293],
      [500, 273],
      [540, 264],
      [580, 270],
      [605, 290],
      [613, 316],
      [594, 350],
      [560, 371],
      [510, 410],
    ),
    root: one(480, 355),
    tip: one(612, 308),
  },
  fringe: {
    pts: trace(
      [470, 400],
      [548, 375],
      [590, 385],
      [622, 410],
      [638, 445],
      [634, 490],
      [618, 528],
      [598, 542],
      [579, 535],
      [557, 503],
      [512, 487],
      [455, 470],
    ),
    root: one(525, 430),
    tip: one(598, 542),
  },
  backtop: {
    pts: trace(
      [370, 340],
      [326, 310],
      [295, 285],
      [262, 275],
      [215, 285],
      [165, 312],
      [130, 345],
      [114, 372],
      [124, 397],
      [158, 422],
      [250, 460],
    ),
    root: one(270, 375),
    tip: one(114, 370),
  },
  back: {
    pts: trace(
      [230, 400],
      [158, 422],
      [90, 427],
      [52, 433],
      [28, 453],
      [24, 478],
      [45, 510],
      [85, 536],
      [130, 550],
      [230, 550],
    ),
    root: one(180, 485),
    tip: one(24, 470),
  },
  low: {
    pts: [
      [-50, 60],
      [-88, 50],
      [-110, 34],
      [-127, 15],
      [-127, -2],
      [-114, -11],
      [-86, -11],
      [-50, -12],
    ],
    root: [-66, 18],
    tip: [-128, 4],
  },
  nape: {
    pts: [
      [-50, 0],
      [-86, -11],
      [-98, -28],
      [-99, -42],
      [-88, -54],
      [-66, -59],
      [-34, -57],
      [-18, -30],
    ],
    root: [-52, -28],
    tip: [-98, -46],
  },
};
// Standing up, a lock turns toward the crown and grows a little longer.
const lockShape = (name: LockName, { a, b, long }: Lock, rise: number): P[] => {
  const { pts, root, tip } = HAIR[name];
  const ax = unit(add(tip, mul(root, -1)));
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const nx: P = [-ax[1], ax[0]];
  const up = ((90 - LOCKS[name].deg) / 90) * rise * 0.2;
  return pts.map((q) => {
    const p = add(q, mul(root, -1));
    let [al, ac] = [p[0] * ax[0] + p[1] * ax[1], p[0] * nx[0] + p[1] * nx[1]];
    const u = clamp(al / len, 0, 1.05);
    const w = u * u * (3 - 2 * Math.min(u, 1));
    const s = long + 0.16 * rise;
    [al, ac] = [al * (1 + s * w), ac * (1 - 0.5 * s * w)];
    const [x, y] = rot((a * 0.75 + up) * w + b * w * w * 0.55, [al, ac]);
    return add(root, add(mul(ax, x), mul(nx, y)));
  });
};

// Turning to look back the head goes through a front view: `face` 1 toward the
// door, -1 back, in between how far it has come.
const MID = -6; // the skull's middle, about which it turns
const headMap = (p: Pose) => {
  const face = Math.cos(Math.PI * p.turn);
  const wide = Math.sign(face || 1) * (0.86 + 0.14 * Math.abs(face));
  const tilt = p.nod * face;
  const X = (q: P, k = wide): P => {
    const [x, y] = [
      (MID + (q[0] - 30 - MID) * k) * (1 + p.squash * -0.8),
      (q[1] + 45) * (1 + p.squash),
    ];
    return world(add(add(p.head, [0, 25]), rot(tilt, [x, y])));
  };
  return { face, X };
};
const disc = (x: number, y: number, a: number, b: number, t: number): P[] =>
  Array.from({ length: 12 }, (_, i) => (i / 12) * 2 * Math.PI).map(
    (v): P => add([x, y], rot(t, [a * Math.cos(v), b * Math.sin(v)])),
  );
const arch = (
  x: number,
  y: number,
  w: number,
  h: number,
  thick: number,
): P[] => [
  [x - w, y],
  [x - w * 0.5, y + h * 0.75],
  [x, y + h],
  [x + w * 0.5, y + h * 0.75],
  [x + w, y],
  [x + w * 0.45, y + h * 0.75 - thick],
  [x, y + h - thick],
  [x - w * 0.45, y + h * 0.75 - thick],
];
const headCoats = (
  p: Pose,
  lips?: Lips,
): {
  hair: Coat[];
  face: Coat[];
  ear: Coat[];
  features: Coat[];
  front: boolean;
} => {
  const { face, X } = headMap(p);
  const { eye: e, press, brow, o, smile, joy, look } = p.face;
  const front = Math.abs(face) < 0.72;
  const shape = (pts: P[], k?: number) =>
    flow(
      pts.map((q) => X(q)),
      k,
    );
  const hair = [
    ...(Object.keys(HAIR) as LockName[]).map((k) =>
      shape(lockShape(k, p.locks[k], p.rise)),
    ),
    shape(CORE, 0.3),
  ].map((d): Coat => ({ d, fill: c.night }));
  const ink = (pts: P[]): Coat => ({
    d: flow(pts.map((q) => X(q))),
    fill: c.night,
  });
  const eyeAt = (x: number, y: number): Coat =>
    joy > 0.75
      ? ink(arch(x, y - 5, 13, 11, 6))
      : ink(
          disc(
            x,
            y + 5 * brow,
            (6.8 + 1.2 * (1 - clamp(e))) * (0.6 + 0.4 * Math.max(1, e)),
            Math.max(13.5 * e, 1.9),
            -0.16,
          ),
        );
  const mouthAt = (x: number, y: number, k = 1): Coat => {
    if (o > 0.05)
      return ink(
        disc(x + 2 * k, y + 4, (3.5 + 6 * o) * k, 3 + 10 * o, -0.1 * k),
      );
    const [w, d] = [
      (13 + 1.5 * smile + 9 * joy) * k,
      (6 + 5 * smile + 9 * joy) * (1 - 0.8 * press),
    ];
    const m = x - 5 * joy * k;
    return ink([
      [m - w - 3 * joy * k, y + 3 * smile + 5 * joy],
      [m, y - 3 * joy],
      [m + w * (1 - 0.25 * joy), y + 1.5 * smile + 4 * joy],
      [m + w * 0.6, y - 3 - d * 0.62],
      [m, y - 3 - d],
      [m - w * 0.6, y - 3 - d * 0.68],
    ]);
  };
  if (front) {
    // Between the two profiles: what sits on the face goes round with it, as on
    // a ball seen from the front. `round` is an angle from straight at us.
    const turned = Math.asin(face);
    const C = 24 + 20 * face;
    const on = (round: number) => C + 78 * Math.sin(turned + round);
    const down = p.nod * 34; // looking down, the face slides down it
    const seen = (round: number) => Math.cos(turned + round);
    const F = (pts: P[], k?: number) =>
      flow(
        pts.map((q) => X(q, 1)),
        k,
      );
    const outline = (
      [
        [-64, 50],
        [0, 66],
        [64, 50],
        [78, 8],
        [72, -34],
        [44, -72],
        [0, -86],
        [-44, -72],
        [-72, -34],
        [-78, 8],
      ] as P[]
    ).map(([x, y]): P => [C + x + face * (y < 0 ? 14 : 2), y]);
    const [l, r] = [
      seen(-1.05) > 0 ? on(-1.05) : C - 80,
      seen(1.05) > 0 ? on(1.05) : C + 80,
    ];
    const mid = (u: number) => l + (r - l) * u;
    // how far the hair comes down beside the face: to the ear where there is one
    const [dl, dr] = [-1.05, 1.05].map((q) => 24 - 34 * clamp(seen(q) * 2.4));
    // prettier-ignore
    const cap: P[] = [[l, dl], [l + 5, 32], [mid(0.18), 46], [mid(0.36), 35], [mid(0.52), 48], [mid(0.7), 36], [r - 6, 42], [r - 2, 24], [r, dr], [Math.max(r + 6, C + 76), dr - 14], [C + 90, dr + 10], [C + 92, 44], [C + 60, 92], [C, 108], [C - 60, 92], [C - 92, 44], [C - 90, dl + 10], [Math.min(l - 6, C - 76), dl - 14]];
    const eye = (round: number) =>
      disc(
        on(round),
        21 + down + 5 * brow,
        (6.8 + 1.2 * (1 - clamp(e))) * (0.35 + 0.65 * seen(round)),
        Math.max(13 * e, 1.9),
        0,
      );
    const line = (pts: P[]): Coat => ({ d: F(pts), fill: c.night });
    const [lips, near] = [on(0) + 3 * face, 0.55 + 0.35 * seen(0)];
    return {
      hair,
      front,
      face: [
        { d: F(outline), fill: c.skin, rim: true, see: "face" },
        { d: F(cap, 0.28), fill: c.night },
      ],
      features: [
        ...[-0.4, 0.4].filter((q) => seen(q) > 0.25).map((q) => line(eye(q))),
        // the nose: only its shaded underside, or it would be a third dot
        {
          d: F(
            [
              [-11, -3],
              [-3, -5],
              [7, -3],
              [12, 4],
              [12, -5],
              [5, -13],
              [-6, -13],
              [-12, -9],
            ].map(([x, y]): P => [on(0) + 13 * face - x * (face < 0 ? -1 : 1), y - 8 + down]),
          ),
          fill: c.skinShade,
        },
        // small and curious, a little up on the side they look to
        o > 0.05
          ? line(disc(lips, -31 + down, (3.5 + 6 * o) * near, 3 + 10 * o, 0))
          : line(
              [
                [-10, 2],
                [0, 0],
                [9, -1],
                [9, -5],
                [0, -5],
                [-10, -2],
              ].map(([x, y]): P => [lips + x * near * (face < 0 ? 1 : -1), y - 33 + down]),
            ),
      ],
      ear: [-1.6, 1.6]
        .filter((q) => seen(q) > 0.12)
        .map((q) => ({
          d: F(EAR.map(([x, y]): P => [on(q) - Math.sign(q) * x * 0.75, y])),
          fill: c.skin,
        })),
    };
  }
  return {
    hair,
    front,
    face: [{ d: shape(lips ? profile(lips) : FACE), fill: c.skin, rim: true, see: lips ? undefined : "face" }],
    // so close up the head runs out of the frame, and it is the eye that must be seen
    features: lips ? [{ ...eyeAt(94, 21), see: "eye" }] : [eyeAt(94 + 5 * look, 21 - 7 * look), mouthAt(99, -45)],
    ear: [{ d: shape(EAR), fill: c.skin }],
  };
};

// ---------------------------------------------------------------- put together

const [RX, RY] = [poster.toward[0] * poster.rim, poster.toward[1] * poster.rim];
// A spark lights them from the door's side: for as long as it does, a blue edge
// there instead of the white one.
const sparkEdge = (flash: number): P => [
  poster.rim * (0.9 + 1.3 * flash),
  poster.rim * 0.5 * flash,
];
const Coats: React.FC<{ coats: Coat[]; flash?: number; rim?: number }> = ({
  coats,
  flash = 0,
  rim = 1,
}) => (
  <>
    {coats.map((q, i) => (
      <React.Fragment key={i}>
        {q.edge ? (
          <path
            d={q.d}
            fill={q.edge}
            transform={`translate(${-RX * 0.95 * rim} ${-RY * 0.7 * rim})`}
          />
        ) : null}
        {q.rim ? (
          <path d={q.d} fill={c.white} opacity={q.rim === true || q.rim === 1 ? undefined : q.rim} transform={`translate(${RX * rim} ${RY * rim})`} />
        ) : null}
        {q.rim && flash > 0 ? (
          <path
            d={q.d}
            fill={c.glow[1]}
            transform={`translate(${sparkEdge(flash).join(" ")})`}
          />
        ) : null}
        <path d={q.d} fill={q.fill} data-see={q.see} />
      </React.Fragment>
    ))}
  </>
);
export const Child: React.FC<{
  pose: Pose;
  look: Look;
  shade?: number;
  dim?: number; // 0..1 how far the legs go without a rim, on a dark floor
  light?: string;
  arms?: boolean; // false: the shot draws its own
  rim?: number; // share of the rim's width: a camera close in draws it thinner
}> = ({ pose, look, shade = 0, dim = 0, light, arms = true, rim = 1 }) => {
  const id = useSafeId();
  const legs = [...legCoats(pose, "f", dim), ...legCoats(pose, "n", dim)];
  const sleeve = { f: sleeveCoat(pose, "f"), n: sleeveCoat(pose, "n") };
  const flash = look.flash ?? 0;
  const head = headCoats(pose, look.lips);
  const sweater = sweaterCoat(pose);
  const collar = collarCoat(pose);
  const hairs = (dx: number, dy: number, fill: string) =>
    head.hair.map((q, i) => (
      <path
        key={i}
        d={q.d}
        fill={fill}
        transform={dx || dy ? `translate(${dx} ${dy})` : undefined}
      />
    ));
  return (
    <g>
      {light ? (
        <clipPath id={`${id}-lit`}>
          <path d={light} />
        </clipPath>
      ) : null}
      {arms ? (
        <>
          <Coats coats={[sleeve.f]} flash={flash} />
          <JointHand
            pose={pose}
            side="f"
            edge={flash > 0 ? sparkEdge(flash) : undefined}
            cuff={sleeve.f.cuff}
            withKey={look.key}
            under={[...legs, sweater].map((q) => q.d)}
            across={handShapes(pose, "n")}
          />
        </>
      ) : null}
      <Coats coats={legs} />
      <Coats coats={[sweater]} flash={flash} rim={rim} />
      <g clipPath={light ? `url(#${id}-lit)` : undefined}>
        {hairs(RX * rim, RY * rim, c.white)}
      </g>
      {head.front ? hairs(0, 0, c.night) : null}
      <Coats coats={head.face} flash={flash} rim={rim} />
      <Coats coats={head.features} />
      {head.front ? null : hairs(0, 0, c.night)}
      <Coats coats={[...head.ear, collar]} rim={rim} />
      {arms ? (
        <>
          <Coats coats={[sleeve.n]} />
          <JointHand pose={pose} side="n" cuff={sleeve.n.cuff} />
        </>
      ) : null}
      {shade > 0 ? (
        <g opacity={shade}>
          {outlines(pose).map((d, i) => (
            <path key={i} d={d} fill={c.night} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// Every shape of the child, for its shade and its shadow: all of it, one leg,
// or all but the legs.
const outlines = (p: Pose, part: Side | "all" | "body" = "all"): string[] => {
  const legs = (side: Side) => legCoats(p, side, 1);
  if (part === "n" || part === "f") return legs(part).map((q) => q.d);
  const head = headCoats(p);
  return [
    sleeveCoat(p, "f"),
    ...(part === "body" ? [] : [...legs("f"), ...legs("n")]),
    sweaterCoat(p),
    ...head.hair,
    ...head.face,
    collarCoat(p),
    sleeveCoat(p, "n"),
  ]
    .map((q) => q.d)
    .concat(handShapes(p, "f"), handShapes(p, "n"));
};

// The child's shadow: its own outline laid on the floor in one color, toward us
// 0.42 per unit of height and aside 0.52. A stroke rounds it off: laid flat,
// every small notch would turn into a splinter. Each leg is laid down from its
// own foot's floor line, so its shadow starts at the shoe.
export const ChildShadow: React.FC<{ pose: Pose }> = ({ pose }) => {
  const [lay, slant] = [0.42, 0.52];
  const laid = (g: number, part: Side | "body") => (
    <g
      transform={`matrix(1 0 ${slant} ${-lay} ${-slant * g} ${g * (1 + lay)})`}
    >
      {outlines(pose, part).map((d, i) => (
        <path key={i} d={d} strokeWidth={10} />
      ))}
    </g>
  );
  return (
    <g fill={c.rugShade} stroke={c.rugShade} strokeLinejoin="round">
      {laid(GROUND.f + 3, "f")}
      {laid(GROUND.n + 2, "n")}
      {laid((GROUND.n + GROUND.f) / 2, "body")}
    </g>
  );
};

// ---------------------------------------------------------------- places on the child

export const headPoint = (p: Pose, q: P): P => headMap(p).X(q);
export const hairPoints = (p: Pose): P[] =>
  (Object.keys(HAIR) as LockName[]).flatMap((k) =>
    lockShape(k, p.locks[k], p.rise).map((q) => headPoint(p, q)),
  );
export const soleOf = (p: Pose, side: Side): P =>
  add(
    world(add(p.ankle[side], rot(p.pitch[side], [30 - ANK[0], 12 - ANK[1]]))),
    [0, GROUND[side]],
  );

// Where charge i (0..3) sits, each riding on its own part. In the walk: crown,
// back of the hair, near shoulder, near shin; the near arm sweeps all of the
// torso, so a sign on the chest or the back can't stay clear. In the hook's
// framing, which cuts the legs, the fourth sits on the sweater's chest.
export const BODY_CHARGE_R = 42;
export const HOOK_CHARGE_R = 25;
export const bodySlot = (p: Pose, i: number): P => {
  if (i === 0) return headPoint(p, [24, 128]);
  if (i === 1) return headPoint(p, [-62, 40]);
  if (i === 2) return world(mixP(p.shoulder.n, p.elbow.n, 0.22));
  return add(world(mixP(p.knee.n, p.ankle.n, 0.14)), [0, GROUND.n]);
};
export const hookSlot = (p: Pose, i: number): P =>
  i < 3 ? bodySlot(p, i) : world(add(p.chest, rot(-p.lean, [38, -74])));
