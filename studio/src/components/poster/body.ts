import type { HandPose, Shape } from "./jointHand";
import {
  blur,
  hill,
  Key,
  later,
  make,
  mapT,
  read,
  size,
  smooth01,
  soft,
  speed,
  spline,
  spring,
  through,
  timeOf,
  Track,
} from "./motion";
import { clamp, P } from "./kit";

// The child's body in motion. A Score is what somebody decided: where the feet
// stand and when, and how hips, back, head, arms and face go. `perform` adds what
// weight does: the legs reach for the feet, the back gives and springs, the head,
// forearms and hands are dragged, and every lock, the collar, the hem and the
// cuffs hang on springs of their own.
//
// Lengths here are the rig's own, y up from the floor; `K` of them make a world
// unit. Angles: a limb's from hanging, forward +; the back's from upright,
// forward +; the head's nose up +.

export const K = 1.07;
export const world = (p: P): P => [p[0] * K, -p[1] * K];
const RAD = Math.PI / 180;
export const THIGH = 99;
export const SHIN = 98;
const [UPPER, FORE] = [82, 70];
export const BALL = 68; // from the heel to where the shoe bends...
const TIP = 101; // ...and to its tip
export const ANK: P = [28, 42];
export const BACK = 150; // the hips to the top of the chest

export type Side = "n" | "f";
// The shape of a hand over the shot (jointHand.tsx → Shape).
export type Grip = Record<keyof Shape, Track>;
// A foot's stay on the floor: from `t`, the heel starts to rise at `rise`, the
// toe leaves at `off`. `x` the heel; `lift` the height of the swing to here;
// `heel` 0..1 how much it lands on the heel; `roll` 0..1 how far it rolls over
// the toes on leaving.
export type Plant = {
  t: number;
  x: number;
  rise: number;
  off: number;
  lift: number;
  heel: number;
  roll: number;
};
export type Arm = { upper: Track; bend: Track };
export type Score = {
  frames: number;
  hipX: Track;
  hipY: Track;
  feet: Record<Side, Plant[]>;
  stride: Track; // +1 the near foot is forward .. -1 the far one: hips and shoulders turn with it
  beat: Track; // 0..1 how much the bounce of the hips goes on into back, head and arms
  lean: Track;
  nod: Track;
  arms: Record<Side, Arm>;
  // the far hand led to a place (in the rig's units) instead of swinging
  hand?: { x: Track; y: Track; deg: Track; hold: Track }; // deg: on screen, clockwise; hold 0..1
  grips: Record<Side, Grip>;
  bow: Track; // the front of the body pushed out (+) or pulled in
  shrug: Track; // the shoulders and the collar pulled up
  twist: Track; // the near shoulder goes back
  turn: Track; // the head: 0 facing the door .. 1 facing back
  rise: Track; // the hair standing up
  // how far hair, collar and hem swing (1: as they would); `once`: back past
  // their place a single time, instead of ringing out
  swing: { much: number; once?: boolean };
  face: {
    eye: Track;
    press: Track; // the closed lips pressed together, 0..1
    brow: Track;
    o: Track;
    smile: Track;
    joy: Track;
    look: Track;
  };
};

export type Lock = { a: number; b: number; long: number };
export const LOCKS = {
  top: { deg: 92, hz: [2.5, 1.9], len: 95 },
  front: { deg: 12, hz: [2.9, 2.15], len: 100 },
  fringe: { deg: -58, hz: [2.7, 2.3], len: 105 },
  backtop: { deg: 170, hz: [2.15, 1.55], len: 125 },
  back: { deg: 178, hz: [2.7, 1.85], len: 100 },
  low: { deg: 196, hz: [3.3, 2.35], len: 85 },
  nape: { deg: 205, hz: [4.0, 3.0], len: 90 },
} as const;
export type LockName = keyof typeof LOCKS;

const rot = (rad: number, [x, y]: P): P => [
  Math.cos(rad) * x - Math.sin(rad) * y,
  Math.sin(rad) * x + Math.cos(rad) * y,
];

// ---------------------------------------------------------------- the feet

const OFF = 0.62; // the share of a foot's round at which it leaves the floor
// The shoe's angle and its toes' through that round, toes up +.
const PITCH = through([
  [0, 21],
  [0.035, 12],
  [0.085, 1],
  [0.1, 0],
  [0.28, 0],
  [0.38, -7],
  [0.48, -21],
  [0.56, -41],
  [0.62, -58],
  [0.68, -66],
  [0.75, -52],
  [0.83, -21],
  [0.91, 9],
  [0.965, 22],
  [1, 21],
]);
const TOE = through([
  [0, 23],
  [0.035, 13],
  [0.085, 1],
  [0.1, 0],
  [0.5, 0],
  [0.56, -8],
  [0.62, -30],
  [0.68, -50],
  [0.75, -46],
  [0.83, -18],
  [0.91, 11],
  [0.965, 24],
  [1, 23],
]);
const angle = (
  f: (p: number) => number,
  p: number,
  heel: number,
  roll: number,
) => {
  const a = f(p);
  return RAD * a * (a > 0 ? heel : roll);
};
const stance = (p: number, q: Plant): P => {
  const [th, ph] = [
    angle(PITCH, p, q.heel, q.roll),
    angle(TOE, p, q.heel, q.roll),
  ];
  if (p < 0.2) {
    const [x, y] = rot(th, ANK);
    return [x, y - 9 * (Math.cos(th) + Math.sin(Math.abs(th)) - 1)];
  }
  const ball = rot(ph, [BALL - TIP, 0]);
  const a = rot(th, [ANK[0] - BALL, ANK[1]]);
  return [TIP + ball[0] + a[0], ball[1] + a[1]];
};
const round = (q: Plant) =>
  through([
    [q.t, 0],
    [q.t + 2.75, 0.1],
    [Math.max(q.rise, q.t + 3.5), 0.28],
    [Math.max(q.off, q.t + 5), OFF],
  ]);

type Foot = {
  x: Track;
  y: Track;
  pitch: Track;
  toe: Track;
  down: Track;
  at: (t: number) => Plant | null;
};
const solveFoot = (plants: Plant[], n: number): Foot => {
  const [x, y, pitch, toe, down] = Array.from(
    { length: 5 },
    () => new Float64Array(n),
  );
  const rounds = plants.map(round);
  const swings = plants.slice(1).map((b, i) => {
    const a = plants[i];
    const T = b.t - a.off;
    const [s0, s1] = [stance(OFF, a), stance(0, b)];
    const [p0, p1]: P[] = [
      [a.x + s0[0], s0[1]],
      [b.x + s1[0], s1[1]],
    ];
    // it sets out at the speed the toes give it
    const before = stance(OFF - 1e-3, a);
    const per =
      ((rounds[i](a.off) - rounds[i](a.off - 0.25)) / 0.25) * T * 1000;
    const v0: P = [(s0[0] - before[0]) * per, (s0[1] - before[1]) * per];
    const dx = p1[0] - p0[0];
    const h = b.lift * Math.min(1, 0.35 + Math.abs(dx) / 200);
    return {
      x: spline(
        [
          [0, p0[0]],
          [0.26, p0[0] + 0.3 * dx],
          [0.74, p0[0] + 0.885 * dx],
          [1, p1[0]],
        ],
        v0[0],
        0.16 * dx,
      ),
      y: spline(
        [
          [0, p0[1]],
          [0.22, p0[1] + 0.4 * h + 4 * a.roll],
          [0.74, ANK[1] + 0.55 * h + 6 * b.heel],
          [1, p1[1]],
        ],
        v0[1],
        -34 * b.heel - 8,
      ),
    };
  });
  const standing = (t: number) =>
    plants.findIndex(
      (q, i) => t >= q.t && (t <= q.off || i === plants.length - 1),
    );
  for (let i = 0; i < n; i++) {
    const t = Math.max(timeOf(i), plants[0].t);
    const k = standing(t);
    if (k >= 0) {
      const p = Math.min(rounds[k](t), OFF);
      const a = stance(p, plants[k]);
      [x[i], y[i], down[i]] = [plants[k].x + a[0], a[1], 1];
      [pitch[i], toe[i]] = [
        angle(PITCH, p, plants[k].heel, plants[k].roll),
        angle(TOE, p, plants[k].heel, plants[k].roll),
      ];
      continue;
    }
    const j = plants.findIndex(
      (q, m) => m + 1 < plants.length && t > q.off && t < plants[m + 1].t,
    );
    const [a, b] = [plants[j], plants[j + 1]];
    const u = (t - a.off) / (b.t - a.off);
    [x[i], y[i]] = [swings[j].x(u), swings[j].y(u)];
    const roll = a.roll + (b.roll - a.roll) * u;
    [pitch[i], toe[i]] = [
      angle(PITCH, OFF + (1 - OFF) * u, b.heel, roll),
      angle(TOE, OFF + (1 - OFF) * u, b.heel, roll),
    ];
  }
  return { x, y, pitch, toe, down, at: (t) => plants[standing(t)] ?? null };
};
// Knee between hip and ankle. Near full reach it eases, then stretches a
// little: a leg never locks with a snap.
const legIk = (hip: P, ank: P) => {
  const [dx, dy] = [ank[0] - hip[0], ank[1] - hip[1]];
  const d = Math.hypot(dx, dy);
  const full = THIGH + SHIN;
  const [da, ds] = [full * 0.955, full * 0.038];
  const s = d > da ? d / (da + ds * (1 - Math.exp(-(d - da) / ds))) : 1;
  const [a, b] = [THIGH * s, SHIN * s];
  const ang =
    Math.atan2(dy, dx) +
    Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  return {
    knee: [hip[0] + a * Math.cos(ang), hip[1] + a * Math.sin(ang)] as P,
    stretch: s,
  };
};

// ---------------------------------------------------------------- the whole body

type Limb = Record<Side, Track>;
export type Performance = {
  hip: [Track, Track];
  chest: [Track, Track];
  head: [Track, Track];
  lean: Track; // radians, as every angle from here on
  back: Track;
  nod: Track;
  squash: Track;
  turn: Track;
  shoulder: Record<Side, [Track, Track]>;
  elbow: Record<Side, [Track, Track]>;
  wrist: Record<Side, [Track, Track]>;
  bow: Track;
  hand: Limb;
  drag: Limb; // the part of the hand's angle that is swing
  grips: Record<Side, Grip>;
  sleeve: Limb;
  hipJoint: Record<Side, [Track, Track]>;
  knee: Record<Side, [Track, Track]>;
  ankle: Record<Side, [Track, Track]>;
  pitch: Limb;
  toe: Limb;
  cuff: Limb;
  cuffUp: Limb;
  hem: [Track, Track, Track];
  collar: [Track, Track, Track];
  locks: Record<LockName, { a: Track; b: Track; long: Track }>;
  rise: Track;
  face: Score["face"];
};

export const perform = (s: Score): Performance => {
  const n = size(s.frames);
  const add = (...xs: Track[]) =>
    mapT((...v) => v.reduce((a, b) => a + b, 0), ...xs);
  const { hipX: px, hipY: py } = s;
  const calmY = blur(py, 13);
  const bounce = make(n, (_, i) => (-(py[i] - calmY[i]) / 9) * s.beat[i]);
  const bt = (lag: number) => later(bounce, lag);
  const al = (lag: number) => later(s.stride, lag);

  // ---- legs
  const [turnH, dropH] = [al(0.5), al(4)];
  const legs = (side: Side) => {
    const o = side === "n" ? 1 : -1;
    const f = solveFoot(s.feet[side], n);
    const hip: [Track, Track] = [
      make(n, (_, i) => px[i] + o * 7 * turnH[i] - 3 * o),
      make(n, (_, i) => py[i] - o * 3.2 * dropH[i]),
    ];
    const knee: [Track, Track] = [new Float64Array(n), new Float64Array(n)];
    for (let i = 0; i < n; i++)
      [knee[0][i], knee[1][i]] = legIk(
        [hip[0][i], hip[1][i]],
        [f.x[i], f.y[i]],
      ).knee;
    const shin = make(n, (_, i) =>
      Math.atan2(f.x[i] - knee[0][i], knee[1][i] - f.y[i]),
    );
    const late = spring(f.y, 3.6, 0.3);
    return {
      hip,
      knee,
      ankle: [f.x, f.y] as [Track, Track],
      pitch: f.pitch,
      toe: f.toe,
      cuff: spring(speed(shin), 3.8, 0.35).map((v) => soft(-v * 1.15, 11)),
      cuffUp: late.map((v, i) => soft((v - f.y[i]) * 0.16, 8)),
    };
  };
  const leg = { n: legs("n"), f: legs("f") };

  // ---- back
  const lean = add(
    s.lean,
    bt(1.5).map((v) => 1.6 * v),
  ).map((v) => v * RAD);
  const heavy = spring(py, 3.4, 0.42);
  const bt2 = bt(2);
  const back = make(
    n,
    (_, i) => BACK + soft((heavy[i] - py[i]) * -0.16, 13) - 1.6 * bt2[i],
  );
  const cx = make(n, (_, i) => px[i] + back[i] * Math.sin(lean[i]));
  const cy = make(n, (_, i) => py[i] + back[i] * Math.cos(lean[i]));

  // ---- arms
  const [turnS, dropS] = [al(1.5), al(4.5)];
  const twist = make(n, (_, i) => -11 * turnS[i] - s.twist[i]);
  const bt3 = bt(2);
  const arm = (side: Side) => {
    const near = side === "n";
    const shX = make(
      n,
      (_, i) => cx[i] + (near ? -14 + twist[i] : 22 - twist[i]),
    );
    const shY = make(
      n,
      (_, i) =>
        cy[i] +
        (near ? -25 + 2.5 * dropS[i] : -24 - 2.5 * dropS[i]) +
        0.8 * s.shrug[i],
    );
    const up = blur(s.arms[side].upper, 1.3).map((v) => v * RAD);
    // the forearm is dragged along, then catches up; it never bends backwards
    const want = make(
      n,
      (_, i) =>
        (s.arms[side].bend[i] + 9 * bt3[i] * s.beat[i]) * RAD +
        s.beat[i] * 0.42 * (up[i] + 0.08),
    );
    const drag = spring(speed(up), 3, 0.5);
    const bend = spring(want, 3.4, 0.5).map(
      (v, i) =>
        0.06 +
        Math.log1p(Math.exp((v + soft(-drag[i] * 0.035, 0.4) - 0.06) * 9)) / 9,
    );
    const el: [Track, Track] = [
      make(n, (_, i) => shX[i] + UPPER * Math.sin(up[i])),
      make(n, (_, i) => shY[i] - UPPER * Math.cos(up[i])),
    ];
    const wr: [Track, Track] = [
      make(n, (_, i) => el[0][i] + FORE * Math.sin(up[i] + bend[i])),
      make(n, (_, i) => el[1][i] - FORE * Math.cos(up[i] + bend[i])),
    ];
    const led = near ? undefined : s.hand;
    if (led)
      for (let i = 0; i < n; i++) {
        const w = led.hold[i];
        if (w <= 0) continue;
        const to: P = [
          wr[0][i] + (led.x[i] - wr[0][i]) * w,
          wr[1][i] + (led.y[i] - wr[1][i]) * w,
        ];
        const sh: P = [shX[i], shY[i]];
        const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]);
        // like the leg: it eases into full reach, then stretches
        const full = UPPER + FORE;
        const k =
          d > full * 0.95
            ? d /
              (full *
                (0.95 +
                  0.045 * (1 - Math.exp(-(d - full * 0.95) / (full * 0.045)))))
            : 1;
        const [a, b] = [UPPER * k, FORE * k];
        const ang =
          Math.atan2(to[1] - sh[1], to[0] - sh[0]) -
          Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
        [el[0][i], el[1][i], wr[0][i], wr[1][i]] = [
          sh[0] + a * Math.cos(ang),
          sh[1] + a * Math.sin(ang),
          to[0],
          to[1],
        ];
      }
    const fore = make(n, (_, i) =>
      Math.atan2(wr[0][i] - el[0][i], el[1][i] - wr[1][i]),
    );
    const w = speed(fore);
    const flop = spring(w, 3.3, 0.42);
    // on the move the fingers close a little as the arm comes forward
    const flex = spring(w, 2.6, 0.45).map(
      (v, i) => soft(v * 0.055, 0.3) * s.beat[i],
    );
    const g = s.grips[side];
    return {
      drag: flop.map((v) => soft(-v * 0.075, 0.5)),
      grip: {
        ...g,
        index: mapT((a, b) => clamp(a + b), g.index, flex),
        curl: mapT((a, b) => clamp(a + b), g.curl, flex),
        thumb: mapT((a, b) => clamp(a + b, -1), g.thumb, flex),
      },
      shoulder: [shX, shY] as [Track, Track],
      elbow: el,
      wrist: wr,
      hand: fore.map((v, i) => {
        const free = v + soft(-flop[i] * 0.075, 0.5) + 0.05;
        const h = led ? led.hold[i] : 0;
        return h > 0 ? free + ((90 - led!.deg[i]) * RAD - free) * h : free;
      }),
      sleeve: spring(w, 3.6, 0.35).map((v) => soft(-v * 1.5, 9)),
    };
  };
  const arms = { n: arm("n"), f: arm("f") };

  // ---- head
  const [btN, alN] = [bt(2.5), al(2)];
  const nod = make(n, (_, i) => (s.nod[i] - 2.6 * btN[i] + alN[i]) * RAD);
  const lateHead = spring(cy, 3.2, 0.45);
  const hx = make(n, (_, i) => cx[i] + 6 + 34 * Math.sin(lean[i] * 0.5));
  const hy = make(
    n,
    (_, i) =>
      cy[i] +
      26 +
      soft((lateHead[i] - cy[i]) * -0.12, 9) -
      0.12 * s.shrug[i] +
      17 * smooth01(-lean[i] / (13 * RAD)) +
      20 * s.turn[i],
  );
  const push = spring(speed(speed(blur(hy, 0.6))), 4.5, 0.5);
  const squash = push.map((v) => soft((v / 9000) * 0.06, 0.075));

  // ---- cloth
  const { much } = s.swing;
  const calm = (z: number) => (s.swing.once ? 1.7 * z : z);
  const [lateCy, lateCx] = [spring(cy, 3.4, calm(0.3)), spring(cx, 2.6, calm(0.35))];
  const [lateHx, lateHy] = [spring(px, 2.4, calm(0.3)), spring(py, 2.8, calm(0.28))];
  const swayHem = spring(speed(lean), 2.6, calm(0.35));
  // on the move the hem would trail by the walking speed itself: only changes of speed swing it
  const drift = blur(
    make(n, (_, i) => lateHx[i] - px[i]),
    14,
  );

  // ---- hair: every lock a two-part pendulum of its own weight
  const crown = make(n, (_, i) => hx[i] + rot(nod[i], [-20, 170])[0]);
  const crownY = make(n, (_, i) => hy[i] + rot(nod[i], [-20, 170])[1]);
  const [gx, gy] = [
    speed(speed(blur(crown, 0.5))),
    speed(speed(blur(crownY, 0.5))),
  ];
  const locks = Object.fromEntries(
    Object.entries(LOCKS).map(([name, { deg, hz, len }]) => {
      const [c, q] = [Math.cos(deg * RAD), Math.sin(deg * RAD)];
      const side = make(n, (_, i) => -(gx[i] * -q + gy[i] * c) / len);
      const swing = (h: number, z: number, z2: number) => {
        const [thrown, trail] = [spring(side, h, calm(z)), spring(nod, h, calm(z2))];
        return thrown.map(
          (v, i) => v / (2 * Math.PI * h) ** 2 + (trail[i] - nod[i]) * 0.9,
        );
      };
      const pull = spring(
        make(n, (_, i) => gx[i] * c + gy[i] * q),
        hz[0],
        calm(0.4),
      );
      return [
        name,
        {
          a: swing(hz[0], 0.34, 0.4).map((v) => much * soft(v, 0.42)),
          b: swing(hz[1], 0.3, 0.35).map((v) => much * soft(v, 0.62)),
          long: pull.map((v) =>
              much * soft((-v / (2 * Math.PI * hz[0]) ** 2 / len) * 0.5, 0.16),
          ),
        },
      ];
    }),
  ) as Performance["locks"];

  const both = <T>(f: (side: Side) => T): Record<Side, T> => ({
    n: f("n"),
    f: f("f"),
  });
  return {
    hip: [px, py],
    chest: [cx, cy],
    head: [hx, hy],
    lean,
    back,
    nod,
    squash,
    turn: s.turn,
    shoulder: both((q) => arms[q].shoulder),
    elbow: both((q) => arms[q].elbow),
    wrist: both((q) => arms[q].wrist),
    bow: s.bow,
    hand: both((q) => arms[q].hand),
    drag: both((q) => arms[q].drag),
    grips: both((q) => arms[q].grip),
    sleeve: both((q) => arms[q].sleeve),
    hipJoint: both((q) => leg[q].hip),
    knee: both((q) => leg[q].knee),
    ankle: both((q) => leg[q].ankle),
    pitch: both((q) => leg[q].pitch),
    toe: both((q) => leg[q].toe),
    cuff: both((q) => leg[q].cuff),
    cuffUp: both((q) => leg[q].cuffUp),
    hem: [
      make(n, (_, i) =>
        much * soft((lateHx[i] - px[i] - drift[i]) * 0.55 - swayHem[i] * 5, 16),
      ),
      make(n, (_, i) => much * soft((lateHy[i] - py[i]) * 0.48, 22)),
      al(4.5).map((v) => much * 3.5 * v),
    ],
    collar: [
      make(n, (_, i) => much * soft((lateCx[i] - cx[i] - drift[i] * 0.9) * 0.35, 7)),
      make(
        n,
        (_, i) => much * soft((lateCy[i] - cy[i]) * 0.42, 11) + 0.3 * s.shrug[i],
      ),
      spring(
        make(
          n,
          (_, i) =>
            -lean[i] * (lean[i] > 0 ? 0.7 : 0.1) +
            nod[i] * 0.45 * Math.cos(Math.PI * s.turn[i]),
        ),
        3.6,
        calm(0.4),
      ),
    ],
    locks,
    rise: s.rise,
    face: s.face,
  };
};

// ---------------------------------------------------------------- one frame of it

const at2 = (q: [Track, Track], t: number): P => [read(q[0], t), read(q[1], t)];
// Each joint moves a little later than the one before it.
const gripAt = (p: Performance, side: Side, t: number): HandPose => {
  const g = p.grips[side];
  const curl = (k: number) =>
    [0, 1, 2].map((j) => read(k ? g.curl : g.index, t - j - k / 2));
  return {
    angle: read(p.hand[side], t),
    open: read(g.open, t),
    thumb: read(g.thumb, t - 0.5),
    curl: [0, 1, 2, 3].map(curl),
    drag: [0, 1, 2].map((j) => read(p.drag[side], t - j - 1)),
  };
};
export type Pose = ReturnType<typeof poseAt>;
export const poseAt = (p: Performance, t: number) => {
  const limb = (q: Record<Side, [Track, Track]>) => ({
    n: at2(q.n, t),
    f: at2(q.f, t),
  });
  const each = (q: Limb) => ({ n: read(q.n, t), f: read(q.f, t) });
  const f = p.face;
  return {
    hip: at2(p.hip, t),
    chest: at2(p.chest, t),
    head: at2(p.head, t),
    lean: read(p.lean, t),
    back: read(p.back, t),
    nod: read(p.nod, t),
    squash: read(p.squash, t),
    turn: read(p.turn, t),
    shoulder: limb(p.shoulder),
    elbow: limb(p.elbow),
    wrist: limb(p.wrist),
    bow: read(p.bow, t),
    grip: { n: gripAt(p, "n", t), f: gripAt(p, "f", t) },
    sleeve: each(p.sleeve),
    hipJoint: limb(p.hipJoint),
    knee: limb(p.knee),
    ankle: limb(p.ankle),
    pitch: each(p.pitch),
    toe: each(p.toe),
    cuff: each(p.cuff),
    cuffUp: each(p.cuffUp),
    hem: p.hem.map((q) => read(q, t)),
    collar: p.collar.map((q) => read(q, t)),
    locks: Object.fromEntries(
      Object.entries(p.locks).map(([k, q]) => [
        k,
        { a: read(q.a, t), b: read(q.b, t), long: read(q.long, t) },
      ]),
    ) as Record<LockName, Lock>,
    rise: read(p.rise, t),
    face: {
      eye: read(f.eye, t),
      press: read(f.press, t),
      brow: read(f.brow, t),
      o: read(f.o, t),
      smile: read(f.smile, t),
      joy: read(f.joy, t),
      look: read(f.look, t),
    },
  };
};

// ---------------------------------------------------------------- for writing scores

export const scoreKit = (frames: number) => {
  const n = size(frames);
  const flat = (v: number) => make(n, () => v);
  // eased from key to key, then rounded off over `soften` frames
  const keys = (k: readonly Key[], soften = 0) => {
    const f = through([...k].sort((a, b) => a[0] - b[0]));
    const x = make(n, (t) => f(t));
    return soften ? blur(x, soften) : x;
  };
  const blinks = (at: readonly number[], open: Track, long = 2.4) =>
    open.map((v, i) =>
      at.reduce(
        (e, b) =>
          Math.min(e, v * (1 - clamp(1.3 - Math.abs(timeOf(i) - b) / long))),
        v,
      ),
    );
  // a hand from shape to shape
  const grip = (k: readonly (readonly [number, Shape])[]): Grip => {
    const part = (q: keyof Shape) =>
      keys(k.map(([t, v]) => [t, v[q]] as const));
    return {
      index: part("index"),
      curl: part("curl"),
      thumb: part("thumb"),
      open: part("open"),
    };
  };
  return {
    n,
    grip,
    flat,
    keys,
    blinks,
    sum: (...xs: Track[]) =>
      mapT((...v) => v.reduce((a, b) => a + b, 0), ...xs),
    hill: (a: number, b: number, c: number, d: number) =>
      make(n, (t) => hill(t, a, b, c, d)),
  };
};
// Breathing and the weight going from foot to foot, for a child who stands:
// slow, and never two of them in step. `from`: where in it the shot opens.
export const idle = (n: number, on: Track, from = 0) => {
  const made = (f: (t: number) => number) => make(n, (t, i) => on[i] * f(t + from));
  return {
    hipX: made((t) => 1.5 * Math.sin(t / 19 + 0.6) + 0.6 * Math.sin(t / 7.7)),
    hipY: made((t) => 0.9 * Math.sin(t / 9.5) - 0.35 * Math.sin(t / 19 + 0.6) ** 2),
    lean: made((t) => 0.5 * Math.sin(t / 9.5 - 0.8) + 0.35 * Math.sin(t / 23)),
    nod: made((t) => 0.8 * Math.sin(t / 13.5 - 1.2) - 0.4 * Math.sin(t / 9.5 - 1.2)),
  };
};
