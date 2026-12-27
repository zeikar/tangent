import React from "react";
import { poster } from "../../style/theme";
import { K, Pose, Side, world } from "./body";
import { smooth01 } from "./motion";
import { keyPath } from "./key";
import {
  add,
  clamp,
  cutOut,
  flow,
  mixP,
  mul,
  P,
  poly,
  unit,
  useSafeId,
} from "./kit";

// The child's hands in the wide shots: one jointed hand, drawn from balls in
// space seen flat, so whatever lies between two poses is a hand too. Hand
// space: x to the thumb's side, y down the fingers, z the way the palm faces.
// Near is the right hand, its back to us; far the left, its palm to us; both
// have the thumb forward when they hang. Ported from the test walk (studio/out/
// walk-simple); the shapes follow studio/out/007-keys/10-hands.png. Close-ups
// keep the large drawings (hands.tsx).

const { color: c } = poster;
const SIZE = 1.12; // to the test's hand
const LINE = 1.9; // rig units: half the width of a finger's line
const RAD = Math.PI / 180;

type Ball = { at: P; r: number };
// index .. little: where the knuckle is, its thickness, the finger's length
const KNUCKLES = [
  { x: 13.2, y: 41.5, r: 6.1, long: 32, spread: 27, side: 3 },
  { x: 2.6, y: 44, r: 6.3, long: 36, spread: 6, side: 1 },
  { x: -8.2, y: 42.5, r: 6.1, long: 34.5, spread: -13, side: -1 },
  { x: -18.2, y: 37.5, r: 5.7, long: 27, spread: -34, side: -2 },
];
const PARTS = [0.44, 0.31, 0.25]; // of a finger, joint to joint
const BENDS = [
  [4, 75],
  [6, 100],
  [3, 60],
]; // degrees: at rest, and more when closed
// prettier-ignore
const PALM: P[] = [[-11.5, -14], [-13, -2], [-17.5, 9], [-23, 22], [-24.6, 34], [-21.5, 42], [-9, 48.6], [3, 50.4], [14, 47.6], [19.4, 40], [19.4, 27], [17.2, 14], [13.6, 1], [12, -14]];

// Hand shapes, each 0..1: the index and the other fingers from straight to
// closed (0.5 at ease), the thumb the same (-1: held out), and how far all are spread.
export type Shape = {
  index: number;
  curl: number;
  thumb: number;
  open: number;
};
export const SHAPES = {
  ease: { index: 0.5, curl: 0.55, thumb: 0.5, open: 0 },
  point: { index: 0, curl: 0.985, thumb: -0.75, open: 0 },
  open: { index: 0, curl: 0, thumb: 0, open: 1 },
  key: { index: 0.97, curl: 0.985, thumb: 0.98, open: 0 },
} satisfies Record<string, Shape>;
export type Hold = keyof typeof SHAPES;
export const holdOf = (name: string): Hold => {
  if (!Object.hasOwn(SHAPES, name))
    throw new Error(
      `hold "${name}" is no shape of the child's hand (${Object.keys(SHAPES).join(", ")})`,
    );
  return name as Hold;
};

// A hand at one moment: every joint has its own curl (each a little later than
// the one before) and is dragged by the swing.
export type HandPose = {
  angle: number;
  open: number;
  thumb: number;
  curl: number[][];
  drag: number[];
};
export const still = (s: Shape, angle: number): HandPose => ({
  angle,
  open: s.open,
  thumb: s.thumb,
  curl: KNUCKLES.map((_, k) => PARTS.map(() => (k ? s.curl : s.index))),
  drag: PARTS.map(() => 0),
});
// Little happens until a finger is well on its way to closed.
const closed = (v: number) => 0.25 * v + 0.75 * v ** 5;

const bones = (wrist: P, h: HandPose) => {
  const o = h.open;
  const tilt = 10 * RAD * (1 - o);
  const [ca, sa] = [Math.cos(h.angle), Math.sin(h.angle)];
  const flat = (x0: number, y0: number, z = 0): P => {
    const [x, y] = [
      SIZE * (x0 * Math.cos(tilt) - z * Math.sin(tilt)),
      -SIZE * y0,
    ];
    return world(add(wrist, [ca * x - sa * y, sa * x + ca * y]));
  };
  const ball = (x: number, y: number, z: number, r: number): Ball => ({
    at: flat(x, y, z),
    r: SIZE * K * r,
  });
  const fingers = KNUCKLES.map((q, k) => {
    let [x, y, z] = [q.x, q.y, 0];
    let side = (q.spread * o + q.side * (1 - o)) * RAD;
    let bend = 0;
    const out = [ball(x, y, z, q.r)];
    PARTS.forEach((part, j) => {
      const curl = clamp(
        closed(h.curl[k][j]) + [-0.03, 0, 0.02, 0.04][k] * (1 - o),
      );
      bend += (BENDS[j][0] + BENDS[j][1] * curl) * (1 - 0.6 * o) * RAD;
      side += 0.22 * h.drag[j];
      const l = q.long * part;
      [x, y, z] = [
        x + l * Math.cos(bend) * Math.sin(side),
        y + l * Math.cos(bend) * Math.cos(side),
        z + l * Math.sin(bend),
      ];
      out.push(ball(x, y, z, q.r + 0.3 * o - [0, 0.2, 0.5][j]));
    });
    return out;
  });
  const t = closed(h.thumb);
  let [x, y] = [10, 14];
  const thumb = [ball(x, y, 0, 8.8)];
  for (const [l, deg, r] of [
    [16, 44 + 14 * o + 2 * t, 7.6],
    [14, 21 + 36 * o - 40 * t, 6.8],
    [12, 9 + 44 * o - 82 * t, 6.4],
  ]) {
    [x, y] = [x + l * Math.sin(deg * RAD), y + l * Math.cos(deg * RAD)];
    thumb.push(ball(x, y, 0, r));
  }
  return { palm: flow(PALM.map(([a, b]) => flat(a, b))), fingers, thumb, flat };
};

// ---------------------------------------------------------------- outlines

const round = (q: Ball, from: number, to: number, n = 14): P[] =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map(
    (a): P => [q.at[0] + q.r * Math.cos(a), q.at[1] + q.r * Math.sin(a)],
  );
const heading = (a: Ball, b: Ball) =>
  Math.atan2(b.at[1] - a.at[1], b.at[0] - a.at[0]);
// Two balls and the skin stretched over them.
const bone = (a: Ball, b: Ball) => {
  const d = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]);
  if (d <= Math.abs(a.r - b.r) + 0.01)
    return cutOut(round(a.r > b.r ? a : b, 0, 2 * Math.PI, 28));
  const [t, w] = [heading(a, b), Math.acos((a.r - b.r) / d)];
  return cutOut([
    ...round(b, t - w, t + w),
    ...round(a, t + w, t + 2 * Math.PI - w),
  ]);
};
const boneOf = (f: Ball[], j: number) => bone(f[j], f[j + 1]);
const limb = (f: Ball[]) => [0, 1, 2].map((j) => boneOf(f, j));
// The thumb bends further than a finger and lies on the hand's outline: its
// joints are rounded off, or they show as corners.
const thumbShape = (f: Ball[]) => {
  const at = (i: number) => f[clamp(i, 0, f.length - 1)];
  const line = [f[0]];
  for (let i = 0; i < f.length - 1; i++)
    for (let j = 1; j <= 5; j++) {
      const t = j / 5;
      const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const ease = (p: number, q: number, r: number, s: number) =>
        q +
        0.5 *
          t *
          (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
      line.push({
        at: [0, 1].map((k) =>
          ease(a.at[k], b.at[k], d.at[k], e.at[k]),
        ) as unknown as P,
        r: ease(a.r, b.r, d.r, e.r),
      });
    }
  return line.slice(1).map((q, i) => bone(line[i], q));
};
const open = (pts: P[]) =>
  "M" + pts.map((p) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`).join("L");
// Up one side of a finger, from `from` along its first bone, round its tip and
// back down the other.
const around = (a: Ball, b: Ball, from = 0) => {
  const t = heading(a, b);
  const r = a.r + (b.r - a.r) * from;
  const side = (sg: number) =>
    add(mixP(a.at, b.at, from), mul([Math.cos(t + sg), Math.sin(t + sg)], r));
  const q = Math.PI / 2;
  return open([side(-q), ...round(b, t - q, t + q), side(q)]);
};
export const handShapes = (p: Pose, side: Side) => {
  const b = bones(p.wrist[side], p.grip[side]);
  return [b.palm, ...b.fingers.flatMap(limb), ...thumbShape(b.thumb)];
};

// ---------------------------------------------------------------- the key

// Between thumb and index, in line with the fingers: hand space. "held" its
// ring is inside the fist; "shown" it stands on it, to be looked at.
const KEY_TIP: P = [16.5, 100];
const SHOWN = 27; // how much further out

// ---------------------------------------------------------------- drawing

// The sleeve's opening, how much of it a hand can fill, and where one out of it
// can be: in front of it, and for a thumb or a finger bent far back also
// `beside` the sleeve.
export type Cuff = { mouth: P[]; filled: P[]; reach: P[]; beside: P[][] };
const RIM: P = [poster.toward[0] * poster.rim, poster.toward[1] * poster.rim];
const shift = ([x, y]: P) => `translate(${x} ${y})`;
const FAR = 1e4;

// `under`: what is drawn over this hand later; its rim keeps clear of that, or
// it would stick out where the hand itself is hidden. `across`: the other hand,
// when it lies in front of this one: a line where the two cross.
export const JointHand: React.FC<{
  pose: Pose;
  side: Side;
  cuff: Cuff;
  withKey?: "held" | "shown";
  edge?: P; // a spark's light on it: a blue edge this far out
  under?: string[];
  across?: string[];
}> = ({ pose, side, cuff, withKey, edge: lit, under = [], across }) => {
  const id = useSafeId();
  const h = pose.grip[side];
  const { palm, fingers, thumb, flat } = bones(pose.wrist[side], h);
  const near = side === "n";
  const fist = smooth01((h.curl[1][0] - 0.68) / 0.22);
  const w = LINE * K;
  const pen = (k = 1) => ({
    fill: "none",
    stroke: c.rugShade,
    strokeWidth: 2 * w * k,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  });
  const shapes = [palm, ...fingers.flatMap(limb), ...thumbShape(thumb)];
  const clip = (name: string, ds: string[]) => (
    <clipPath id={`${id}-${name}`}>
      {ds.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </clipPath>
  );
  const palmCut = (d: string) =>
    d === palm ? { clipPath: `url(#${id}-wrist)` } : {};
  const skin = (ds: string[]) =>
    ds.map((d, i) => (
      <path
        key={i}
        d={d}
        fill={c.skin}
        data-see={near ? undefined : "hand"}
        {...palmCut(d)}
      />
    ));
  // A finger's edge, only where it lies on skin already drawn.
  const edge = (name: string, on: string[], lines: string[], k = 1) =>
    k < 0.1 ? null : (
      <>
        {clip(name, on)}
        <g clipPath={`url(#${id}-${name})`}>
          {lines.map((d, i) => (
            <path key={i} d={d} {...pen(k)} />
          ))}
        </g>
      </>
    );
  const lines = (f: Ball[]) => [
    around(f[0], f[1], 0.45),
    around(f[1], f[2]),
    around(f[2], f[3]),
  ];
  const order = near ? [0, 1, 2, 3] : [3, 2, 1, 0];
  const done: string[] = [];
  const drawn = order.map((k) => {
    const f = fingers[k];
    // closed toward us, a finger is one round end lying on the palm
    const folded = !near && h.curl[k][0] > 0.8;
    const out = (
      <React.Fragment key={k}>
        {near
          ? null
          : edge(
              `p${k}`,
              [palm],
              folded ? [around(f[1], f[2])] : lines(f).slice(1),
              smooth01((h.curl[k][0] - 0.68) / 0.22),
            )}
        {done.length
          ? edge(
              `f${k}`,
              [...done],
              folded
                ? [around(f[0], f[1], 0.45), around(f[1], f[2])]
                : lines(f),
            )
          : null}
        {skin(limb(f))}
      </React.Fragment>
    );
    done.push(...limb(f));
    return out;
  });
  const back = near && fist > 0.1;
  const u = unit(add(thumb[2].at, mul(thumb[1].at, -1)));
  // the crease round the ball of the thumb, from the web to the hollow
  const web = add(
    mixP(thumb[1].at, thumb[2].at, 0.6),
    mul([-u[1], u[0]], thumb[1].r),
  );
  const crease = `M${web.join(" ")}Q${flat(5 + 3 * h.open, 29).join(" ")} ${flat(-3 + 3 * h.open, 20 - 4 * h.open).join(" ")}`;
  return (
    <g>
      <path d={poly(cuff.mouth)} fill={c.night} />
      {clip("wrist", [cutOut(cuff.filled), cutOut(cuff.reach)])}
      {clip("cuff", [cuff.filled, cuff.reach, ...cuff.beside].map((q) => cutOut(q)))}
      {under.length ? (
        <mask
          id={`${id}-clear`}
          maskUnits="userSpaceOnUse"
          x={-FAR}
          y={-FAR}
          width={2 * FAR}
          height={2 * FAR}
        >
          <rect
            x={-FAR}
            y={-FAR}
            width={2 * FAR}
            height={2 * FAR}
            fill="#fff"
          />
          {/* a little wider, or a fingertip just past the leg is only its rim */}
          <g
            transform={shift(mul(RIM, 2))}
            fill="#000"
            stroke="#000"
            strokeWidth={poster.rim * 0.8}
          >
            {under.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </mask>
      ) : null}
      <g clipPath={`url(#${id}-cuff)`}>
        <g mask={under.length ? `url(#${id}-clear)` : undefined}>
          <g transform={shift(RIM)}>
            {shapes.map((d, i) => (
              <path key={i} d={d} fill={c.white} {...palmCut(d)} />
            ))}
          </g>
          {lit ? (
            <g transform={shift(lit)}>
              {shapes.map((d, i) => (
                <path key={i} d={d} fill={c.glow[1]} {...palmCut(d)} />
              ))}
            </g>
          ) : null}
        </g>
        {near ? (
          <>
            {skin(thumbShape(thumb))}
            {drawn}
            {edge("t", [boneOf(thumb, 2)], [palm], 1 - fist)}
            {skin([palm])}
            {back
              ? [0, 1, 2].map((k) => {
                  const [a, b] = [KNUCKLES[k], KNUCKLES[k + 1]];
                  const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2 + a.r - 0.5];
                  return (
                    <path
                      key={k}
                      d={open([flat(x, y), flat(x, y - 8 * fist)])}
                      {...pen(0.5 * fist)}
                    />
                  );
                })
              : null}
          </>
        ) : (
          <>
            {skin([palm])}
            {drawn.slice(0, 3)}
            {withKey ? (
              <path
                d={keyPath(([a, b]) =>
                  flat(
                    KEY_TIP[0] - b,
                    KEY_TIP[1] + a + (withKey === "shown" ? SHOWN : 0),
                  ),
                )}
                data-see="key"
                fill={c.white}
                stroke={c.rugShade}
                strokeWidth={2 * w}
                strokeLinejoin="round"
                paintOrder="stroke"
              />
            ) : null}
            {drawn[3]}
            {edge(
              "t",
              [palm, ...done],
              [around(thumb[1], thumb[2], 0.6), around(thumb[2], thumb[3])],
            )}
            {skin(thumbShape(thumb))}
            {fist < 0.9 ? <path d={crease} {...pen(0.5 * (1 - fist))} /> : null}
          </>
        )}
        {across ? edge("x", shapes, across) : null}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- places on it

export const tipAt = (hold: Hold, wrist: P, h: HandPose): P => {
  const b = bones(wrist, h);
  if (hold === "key") return b.flat(...KEY_TIP);
  const [a, z] = [b.fingers[0][2], b.fingers[0][3]];
  return add(z.at, mul(unit(add(z.at, mul(a.at, -1))), z.r));
};
// The wrist (rig units) that brings a hand's tip to `tip` (world), pointing
// `deg` below the level.
export const wristFor = (hold: Hold, tip: P, deg: number): P => {
  const t = tipAt(hold, [0, 0], still(SHAPES[hold], (90 - deg) * RAD));
  return [(tip[0] - t[0]) / K, -(tip[1] - t[1]) / K];
};
