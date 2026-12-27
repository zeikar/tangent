import { useId } from "react";
import { lerp } from "../../storyboard/timeline";

// Shapes of the poster look: path strings built from points, so any joint or
// width can animate. World units, y down.

export type P = readonly [number, number];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const mixP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const unit = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
// Turned clockwise on screen, in degrees.
export const turn = (v: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};
// Path numbers. Coarser, a shape that moves slowly steps instead of gliding.
const n3 = (n: number) => n.toFixed(3);
const xy = (p: P) => `${n3(p[0])} ${n3(p[1])}`;
// A round end is drawn in quarter turns of cubic curve, never as an SVG arc:
// one of about half a circle finds its center from what its radius has over
// half its chord, so a rounding of either throws the whole end about.
const QUARTER = 0.5523; // of the radius: a quarter circle's handles

// Seeded noise: the same frame always draws the same picture.
export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
};

// Timing, in the units of its arguments.
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ss = (t: number) => t * t * (3 - 2 * t);
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
// Goes to 1 fast, overshoots and settles. t in seconds.
export const spring = (t: number, freq = 2.2, damp = 5.5) =>
  t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(2 * Math.PI * freq * t);
// A thing popping into place, `t` seconds after it starts.
export const pop = (t: number) => (t < 0 ? 0 : 1 + 0.35 * Math.exp(-7 * t) * Math.sin(18 * t) - Math.exp(-16 * t));

// A smooth closed curve through points; a third element makes a point a corner.
// All of them wind the same way as tube(), so a union can be one path.
export type SP = readonly [number, number] | readonly [number, number, 1];
const area = (p: readonly SP[]) =>
  p.reduce((sum, a, i) => sum + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0);
const bend = (p0: SP, p1: SP, p2: SP, p3: SP) => {
  const c1 = p1.length === 3 ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
  const c2 = p2.length === 3 ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return `C${n3(c1[0])} ${n3(c1[1])} ${n3(c2[0])} ${n3(c2[1])} ${n3(p2[0])} ${n3(p2[1])}`;
};
export const blob = (raw: readonly SP[]) => {
  const pts = area(raw) > 0 ? [...raw].reverse() : raw;
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n];
  let d = `M${n3(pts[0][0])} ${n3(pts[0][1])}`;
  for (let i = 0; i < n; i++) d += bend(at(i - 1), at(i), at(i + 1), at(i + 2));
  return d + "Z";
};

export const poly = (pts: readonly P[]) => "M" + pts.map(xy).join("L") + "Z";
export const ellipse = (cx: number, cy: number, rx: number, ry: number) => {
  const at = (x: number, y: number) => xy([cx + x * rx, cy + y * ry]);
  const k = QUARTER;
  return (
    `M${at(-1, 0)}C${at(-1, k)} ${at(-k, 1)} ${at(0, 1)}C${at(k, 1)} ${at(1, k)} ${at(1, 0)}` +
    `C${at(1, -k)} ${at(k, -1)} ${at(0, -1)}C${at(-k, -1)} ${at(-1, -k)} ${at(-1, 0)}Z`
  );
};

// A Catmull-Rom curve through points, `per` samples a piece, with a radius
// eased from point to point.
const sampleLine = (pts: readonly P[], rs: readonly number[], per = 24) => {
  const out: { p: P; r: number }[] = [];
  const at = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++)
    for (let j = i > 0 ? 1 : 0; j <= per; j++) {
      const t = j / per;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const cr = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push({ p: [cr(0), cr(1)], r: lerp(rs[i], rs[i + 1], ss(t)) });
    }
  return out;
};

const sides = (pts: readonly P[], rs: readonly number[]) => {
  const s = sampleLine(pts, rs);
  const side = (sg: number) =>
    s.map(({ p, r }, i): P => {
      const a = s[Math.max(0, i - 1)].p;
      const b = s[Math.min(s.length - 1, i + 1)].p;
      const [tx, ty] = unit([b[0] - a[0], b[1] - a[1]]);
      return [p[0] - ty * r * sg, p[1] + tx * r * sg];
    });
  return { L: side(1), R: side(-1).reverse() };
};
const line = (q: P[]) => q.map(xy).join("L");
// Half round from a to b, bulging to the right of the way there (y down), away
// from the limb.
const cap = (a: P, b: P) => {
  const mid = mixP(a, b, 0.5);
  const u = add(a, mul(mid, -1)); // from the middle to a
  const out: P = [u[1], -u[0]]; // from the middle to the tip
  const tip = add(mid, out);
  const to = (p: P, q: P) => xy(add(p, mul(q, QUARTER)));
  return `C${to(a, out)} ${to(tip, u)} ${xy(tip)}C${to(tip, mul(u, -1))} ${to(b, out)} ${xy(b)}`;
};

// A limb: a tube of varying radius along a smooth centerline, its ends round
// or (`flat`) cut square.
export const tube = (pts: readonly P[], rs: readonly number[], flat = false) => {
  const { L, R } = sides(pts, rs);
  return `M${line(L)}${flat ? "L" + line([R[0]]) : cap(L[L.length - 1], R[0])}L${line(R)}${flat ? "" : cap(R[R.length - 1], L[0])}Z`;
};
// An open smooth line through points, for a line inside a figure.
export const curve = (pts: readonly SP[]) => {
  const at = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  let d = `M${n3(pts[0][0])} ${n3(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) d += bend(at(i - 1), at(i), at(i + 1), at(i + 2));
  return d;
};

// The point a share `t` of the way along a line through `pts`, by length:
// curved, or straight from point to point.
export const along = (pts: readonly P[], t: number, curved = true): P => {
  const s = curved ? sampleLine(pts, pts.map(() => 0)).map((q) => q.p) : pts;
  const lens = s.slice(1).map((p, i) => Math.hypot(p[0] - s[i][0], p[1] - s[i][1]));
  let left = clamp(t) * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i]) return mixP(s[i], s[i + 1], left / (lens[i] || 1));
    left -= lens[i];
  }
  return s[s.length - 1];
};

// A brush mark: thin, swelling, thin again; `k` bends it (share of its length).
export const mark = (a: P, b: P, w: number, k = 0.15, from = 0.4) => {
  const n: P = [-(b[1] - a[1]), b[0] - a[0]];
  const q = (t: number): P => add(mixP(a, b, t), mul(n, k * 4 * t * (1 - t)));
  return tube([a, q(0.25), q(0.5), q(0.75), b], [w * from * 0.5, w * lerp(from, 1, 0.8) * 0.5, w * 0.5, w * 0.32, 0.2]);
};

// Two-bone reach: the joint between a and b for bones l1, l2.
export const joint = (a: P, b: P, l1: number, l2: number): P => {
  const d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), l1 + l2 - 0.01);
  const u = unit([b[0] - a[0], b[1] - a[1]]);
  const x = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [a[0] + u[0] * x - u[1] * h, a[1] + u[1] * x + u[0] * h];
};


// An id safe inside url(#...). Suffix it only after a character React's ids
// can't hold (they are base 32, so "r1" + "r" is another element's id).
export const useSafeId = () => "i" + useId().replace(/[^a-zA-Z0-9]/g, "");
