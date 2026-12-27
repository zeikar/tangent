import React from "react";
import { lerp } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Figure, tfOf } from "./figure";
import { add, blob, mul, P, poly, rng, SP, tube, unit, useSafeId } from "./kit";

// The poster look's room: wall and rug, the red door and its brass knob, and
// the spark. World units: the ground line the child walks on is y = 0.

const { color: c } = poster;

export const HORIZON = -64; // where the back wall meets the floor
export const Wall: React.FC<{ lit: boolean; horizon?: number }> = ({ lit, horizon = HORIZON }) => (
  <>
    <rect x={-4000} y={horizon - 3000} width={8000} height={3000} fill={lit ? c.light : c.night} />
    <rect x={-4000} y={horizon} width={8000} height={2400} fill={lit ? c.rug : c.nightFloor} />
  </>
);

// The door, on a side wall that runs toward us from x. Its far edge is lit;
// panels are two marks each, a dark cut and a lit edge. The knob's plate lies on
// the flat between them.
const doorY = (dx: number, v: number) => lerp(-1010 - dx * 0.62, HORIZON + dx * 0.62, v);
export const Door: React.FC<{ x: number; shade?: number }> = ({ x, shade = 0 }) => {
  const rim = poster.rim;
  const q = (x0: number, x1: number, v0: number, v1: number) =>
    poly([
      [x0, doorY(x0, v0)],
      [x1, doorY(x1, v0)],
      [x1, doorY(x1, v1)],
      [x0, doorY(x0, v1)],
    ]);
  const panel = (v0: number, v1: number) => (
    <>
      <path d={q(74, 330, v0, v1)} fill={c.redDeep} />
      <path d={q(84, 330, v0 + 0.012, v1 + 0.012)} fill={c.redLit} />
      <path d={q(84, 330, v0 + 0.012, v1)} fill={c.red} />
    </>
  );
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={q(0, 600, 0, 1)} fill={c.red} />
      <path d={q(26, 46, 0, 1)} fill={c.redDeep} />
      <path d={q(46, 51, 0, 1)} fill={c.redLit} />
      {panel(0.06, 0.4)}
      {panel(0.73, 0.94)}
      <path d={q(-rim * 0.5, rim * 0.5, 0, 1)} fill={c.white} />
      {shade > 0 ? <path d={q(-rim * 0.5, 600, 0, 1)} fill={c.night} opacity={shade} /> : null}
    </g>
  );
};

// Where its knob is, from the door's edge, and the ball's radius.
export const KNOB = { dx: 38, y: -395, r: 40 };

// The same door behind a hand close-up, in screen units: as large as the knob
// at `knob` makes it, between the heights `top` and `foot`, which ends it above
// the caption.
export const DoorClose: React.FC<{ knob: P; r: number; top?: number; foot?: number }> = ({ knob, r, top = -200, foot = 1240 }) => {
  const id = useSafeId();
  const s = r / KNOB.r;
  return (
    <>
      <clipPath id={id}>
        <rect y={top} width={VIDEO.width + 200} height={foot - top} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${knob[0] - KNOB.dx * s} ${knob[1] - KNOB.y * s}) scale(${s})`}>
          <Door x={0} />
        </g>
      </g>
    </>
  );
};

// The knob in profile: the center of its ball, and the ball's radius.
// `spark` 0..1 is a spark's light on it.
export const Knob: React.FC<{ at: P; r: number; rim: number; line: number; spark?: number; shade?: number; see?: boolean }> = ({
  at,
  r,
  see = true,
  rim,
  line,
  spark = 0,
  shade,
}) => {
  const tf = { at, s: r / 100 };
  return (
    <>
      <path d="M60 60L330 330V170L170 0Z" transform={tfOf(tf)} fill={c.redDeep} />
      <Figure
        shade={shade}
        toward={unit([-0.55, -0.83])}
        rim={rim}
        line={line}
        pieces={[
          {
            d: "M118-122C118-140 128-150 140-150C160-150 174-84 174 0C174 84 160 150 140 150C128 150 118 140 118 122Z",
            tf,
            fill: c.brassDeep,
            over: <ellipse cx={136} cy={0} rx={22} ry={128} fill={c.brass} />,
          },
          { d: "M70-42H138V42H70Z", tf, fill: c.brass, in: <path d="M60 4H150V60H60Z" fill={c.brassDeep} /> },
          {
            d: blob([[-104, 0], [-80, -72], [-10, -106], [64, -82], [98, 0], [64, 82], [-10, 106], [-80, 72]] as SP[]),
            tf,
            fill: c.brass,
            in: (
              <>
                <path d="M-120 62C-40 74 60 44 92-60L160-20V160H-120Z" fill={c.brassDeep} />
                <path d="M-70 92C0 100 70 70 92 10L98 30C80 96 0 124-70 104Z" fill={c.brass} />
                <path d={tube([[-72, -8], [-60, -48], [-22, -76]], [9, 15, 12])} fill={c.white} />
                <circle cx={-112} cy={10} r={56} fill={c.white} opacity={0.55 * spark} />
              </>
            ),
          },
        ]}
      />
      {/* what must stay in sight is the side the hand comes to */}
      {see ? <rect x={-100} y={-60} width={60} height={120} transform={tfOf(tf)} fill="none" data-see="knob" /> : null}
    </>
  );
};
// Where the spark lands on a knob, and where four charges rest on its ball.
export const knobFace = (at: P, r: number): P => [at[0] - r * 1.02, at[1] + r * 0.05];
export const knobRest = (at: P, r: number, i: number): P => add(at, [(i % 2 ? 0.24 : -0.46) * r, (i > 1 ? 0.42 : -0.4) * r]);

// A hard bolt from a to b, white with a blue edge and two short forks. A new
// `seed` is a new shape: change it no more than every poster.sparkEvery frames.
// `sway` moves it on in between: a slow writhing, no new shape.
export type SparkSpec = { a: P; b: P; seed: number; power: number; sway?: number };
export const Spark: React.FC<SparkSpec & { w: number }> = ({ a, b, seed, power, sway = 0, w }) => {
  if (power <= 0) return null;
  const r = rng(seed);
  const d: P = [b[0] - a[0], b[1] - a[1]];
  const n: P = [-d[1], d[0]];
  const sg = seed % 2 ? 1 : -1;
  const at = (t: number, o: number): P => add(add(a, mul(d, t)), mul(n, o));
  const ts = [0, 0.19 + r() * 0.05, 0.36 + r() * 0.05, 0.54 + r() * 0.05, 0.75 + r() * 0.05, 1];
  const os = [0, 0.11, -0.12, 0.2, -0.15, 0].map((o, i) => o * sg * (0.85 + r() * 0.3) * (1 + 0.35 * Math.sin(sway * 0.55 + i * 2.1)));
  const main = ts.map((t, i) => at(t, os[i]));
  const fork = (i: number, t: number, o: number): P[] => [main[i], at(ts[i] + t * 0.5, os[i] + o * 0.75), at(ts[i] + t, os[i] + o)];
  const u = unit(n);
  const strip = (q: P[], ks: number[]) => {
    const h = ks.map((k) => (k * w * (0.35 + 0.65 * power)) / 2);
    return poly([...q.map((p, i) => add(p, mul(u, h[i]))), ...q.map((p, i) => add(p, mul(u, -h[i]))).reverse()]);
  };
  const bolt = [
    strip(main, [0.5, 1, 1.15, 1.25, 1.2, 0.9]),
    strip(fork(3, 0.15, 0.17 * sg), [0.7, 0.45, 0.05]),
    strip(fork(2, 0.13, -0.17 * sg), [0.7, 0.4, 0.05]),
  ].join("");
  return (
    <g strokeLinejoin="round" data-see="spark" data-shape={seed}>
      <path d={bolt} fill={c.spark} stroke={c.spark} strokeWidth={w * 1.15} opacity={power} />
      <path d={bolt} fill={c.signInk} stroke={c.signInk} strokeWidth={w * 0.16} opacity={Math.min(1, power * 1.6)} />
    </g>
  );
};

// Its glow, the look's one gradient. Drawn behind the hand, so the finger
// stays a shape.
export const Glow: React.FC<{ at: P; r: number; power: number }> = ({ at, r, power }) => {
  const id = useSafeId();
  if (power <= 0) return null;
  return (
    <>
      <radialGradient id={id}>
        <stop offset={0} stopColor={c.glow[0]} stopOpacity={1} />
        <stop offset={0.13} stopColor={c.glow[1]} stopOpacity={0.95} />
        <stop offset={0.3} stopColor={c.glow[2]} stopOpacity={0.8} />
        <stop offset={0.6} stopColor={c.minus} stopOpacity={0.3} />
        <stop offset={1} stopColor={c.minus} stopOpacity={0} />
      </radialGradient>
      <ellipse cx={at[0]} cy={at[1]} rx={r} ry={r * 0.82} fill={`url(#${id})`} opacity={power} />
    </>
  );
};
