import { clamp } from "./kit";

// Movement solved ahead of time: a shot's whole performance is worked out once,
// from its start on, as plain arithmetic, so every render thread gets the same
// numbers whatever frame it draws first. Times are frames at 30 fps, counted
// from the shot's start; a Track holds a value every quarter frame, from PRE
// frames before the start, so that springs are already swinging as it opens.

export const FPS = 30;
const SUB = 4;
export const PRE = 60;
const DT = 1 / (FPS * SUB);
export type Track = Float64Array;
export type Key = readonly [t: number, v: number];

export const size = (frames: number) => (PRE + Math.ceil(frames) + 2) * SUB;
export const timeOf = (i: number) => i / SUB - PRE;
export const make = (n: number, f: (t: number, i: number) => number): Track =>
  Float64Array.from({ length: n }, (_, i) => f(timeOf(i), i));
export const mapT = (f: (...v: number[]) => number, ...xs: Track[]): Track =>
  xs[0].map((_, i) => f(...xs.map((x) => x[i])));
export const read = (x: Track, t: number) => {
  const q = clamp((t + PRE) * SUB, 0, x.length - 1);
  const i = Math.min(Math.floor(q), x.length - 2);
  return x[i] + (x[i + 1] - x[i]) * (q - i);
};
export const later = (x: Track, frames: number): Track =>
  make(x.length, (t) => read(x, t - frames));

// ---------------------------------------------------------------- curves

const find = (t: readonly number[], q: number) => {
  let i = 0;
  while (i < t.length - 2 && q > t[i + 1]) i++;
  return i;
};
const hermite =
  (t: readonly number[], v: readonly number[], m: readonly number[]) =>
  (q: number) => {
    if (q <= t[0]) return v[0];
    if (q >= t[t.length - 1]) return v[v.length - 1];
    const i = find(t, q);
    const h = t[i + 1] - t[i];
    const u = (q - t[i]) / h;
    return (
      v[i] * (1 + 2 * u) * (1 - u) ** 2 +
      m[i] * h * u * (1 - u) ** 2 +
      v[i + 1] * u * u * (3 - 2 * u) -
      m[i + 1] * h * u * u * (1 - u)
    );
  };
// Through every key, never past one: it eases at the extremes.
export const through = (keys: readonly Key[]) => {
  const [t, v] = [keys.map((k) => k[0]), keys.map((k) => k[1])];
  const n = t.length;
  if (n === 1) return () => v[0];
  const h = t.slice(1).map((x, i) => x - t[i]);
  const d = h.map((x, i) => (v[i + 1] - v[i]) / x);
  const end = (h0: number, h1: number, d0: number, d1: number) => {
    const m = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (m * d0 <= 0) return 0;
    return d0 * d1 <= 0 && Math.abs(m) > 3 * Math.abs(d0) ? 3 * d0 : m;
  };
  const m = t.map((_, i) => {
    if (n === 2) return d[0];
    if (i === 0) return end(h[0], h[1], d[0], d[1]);
    if (i === n - 1) return end(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
    if (d[i - 1] * d[i] <= 0) return 0;
    const [w1, w2] = [2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]];
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return hermite(t, v, m);
};
// The smoothest curve through the keys, setting out and arriving at the speeds
// `v0` and `v1` (per unit of t).
export const spline = (keys: readonly Key[], v0 = 0, v1 = 0) => {
  const [t, v] = [keys.map((k) => k[0]), keys.map((k) => k[1])];
  const n = t.length;
  const m = new Array<number>(n).fill(0);
  const [c, r] = [new Array<number>(n).fill(0), new Array<number>(n).fill(0)];
  r[0] = v0;
  for (let i = 1; i < n - 1; i++) {
    const [h0, h1] = [t[i] - t[i - 1], t[i + 1] - t[i]];
    const [a, b, up] = [1 / h0, 2 / h0 + 2 / h1, 1 / h1];
    const rhs = 3 * ((v[i] - v[i - 1]) / h0 ** 2 + (v[i + 1] - v[i]) / h1 ** 2);
    const k = b - a * c[i - 1];
    c[i] = up / k;
    r[i] = (rhs - a * r[i - 1]) / k;
  }
  m[n - 1] = v1;
  for (let i = n - 2; i >= 0; i--) m[i] = r[i] - c[i] * m[i + 1];
  return hermite(t, v, m);
};

// ---------------------------------------------------------------- weight

// What hangs on `x` by a spring: `hz` its own beat, `z` how fast it calms
// (1: no swing at all).
export const spring = (x: Track, hz: number, z: number): Track => {
  const w = 2 * Math.PI * hz;
  const out = new Float64Array(x.length);
  let [p, v] = [x[0], 0];
  out[0] = p;
  const STEPS = 4;
  const dt = DT / STEPS;
  for (let i = 1; i < x.length; i++) {
    for (let k = 1; k <= STEPS; k++) {
      const to = x[i - 1] + ((x[i] - x[i - 1]) * k) / STEPS;
      v += (w * w * (to - p) - 2 * z * w * v) * dt;
      p += v * dt;
    }
    out[i] = p;
  }
  return out;
};
// Per second.
export const speed = (x: Track): Track =>
  x.map((_, i) => {
    const [a, b] = [Math.max(0, i - 1), Math.min(x.length - 1, i + 1)];
    return (x[b] - x[a]) / ((b - a) * DT);
  });
// Smoothed over about `frames` either way.
export const blur = (x: Track, frames: number): Track => {
  const s = frames * SUB;
  const r = Math.ceil(3 * s);
  const w = Array.from({ length: 2 * r + 1 }, (_, k) =>
    Math.exp(-((k - r) ** 2) / (2 * s * s)),
  );
  const sum = w.reduce((a, b) => a + b, 0);
  return x.map(
    (_, i) =>
      w.reduce((a, b, k) => a + b * x[clamp(i + k - r, 0, x.length - 1)], 0) /
      sum,
  );
};
// Never more than `m` either way, and gently up to it.
export const soft = (x: number, m: number) => m * Math.tanh(x / m);
export const smooth01 = (t: number) => {
  const u = clamp(t);
  return u * u * (3 - 2 * u);
};
// Up from a to b, down from c to d.
export const hill = (t: number, a: number, b: number, c: number, d: number) =>
  smooth01((t - a) / (b - a)) * (1 - smooth01((t - c) / (d - c)));
