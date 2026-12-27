import React from "react";
import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { P, ramp, ss } from "./kit";

// Water in the shoe close-up: the film a charge can leave along, and the damp
// air of a humid day.

const { color: c } = poster;

// The film hugs the shoe (its sole's bottom under the heel at `at`, drawn at
// scale `s`): up the heel, along the bottom, up the toe; and lies on the rug
// under it as far as `y1`. Drying (`wet` 1 to 0), the patch shrinks to the
// sole first, then the line draws in from its ends.
export const FILM = { heel: [-36, -96], bottom: 6, toe: [640, -92] } as const;
export const WetPatch: React.FC<{ at: P; s: number; y1: number; wet: number }> = ({ at, s, y1, wet }) => {
  const k = ss(ramp(wet, 0.45, 1));
  if (k <= 0) return null;
  const [x0, x1] = [at[0] - 26, at[0] + 636 * s];
  const inset = lerp(150, 0, k);
  const h = (y1 - at[1]) * k;
  const r = Math.min(h / 2 + 4, 76);
  return (
    <rect x={x0 - 60 + inset} y={at[1] - 2} width={x1 - x0 + 120 - 2 * inset} height={h + 2} rx={r} fill={c.water} opacity={0.75} />
  );
};
export const WetLine: React.FC<{ at: P; s: number; wet: number }> = ({ at, s, wet }) => {
  const k = ss(ramp(wet, 0, 0.7));
  if (k <= 0) return null;
  const q = (x: number, y: number) => `${at[0] + x * s} ${at[1] + y * s}`;
  const d =
    `M${q(FILM.heel[0] + 14, FILM.heel[1])}C${q(-50, -60)} ${q(-44, FILM.bottom)} ${q(20, FILM.bottom)}` +
    `H${at[0] + 570 * s}C${q(630, FILM.bottom)} ${q(660, -50)} ${q(FILM.toe[0] - 6, FILM.toe[1])}`;
  return (
    <path
      d={d}
      fill="none"
      stroke={c.water}
      strokeWidth={26 * k}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={k < 1 ? `${k} 2` : undefined}
      strokeDashoffset={-(1 - k) / 2}
    />
  );
};

// Damp air: banks of haze, each a few flat bars lying level with round ends,
// drifting sideways in the dark. Level and slow: nothing falls, so it can't be
// taken for rain. Bars are [x from the bank's middle, y, length, near 0 or far
// 1]; `humid` going to 0 thins the banks away one after another.
const BAR = 24; // thickness
const BANKS: { at: P; bars: (readonly [number, number, number, 0 | 1])[] }[] = [
  { at: [800, 60], bars: [[-60, 0, 300, 1], [70, 46, 380, 0], [-10, 92, 210, 1]] },
  { at: [130, 330], bars: [[40, 0, 190, 1], [-60, 46, 260, 0]] },
  { at: [1090, 330], bars: [[40, 0, 280, 1], [-30, 46, 240, 0], [60, 92, 220, 1]] },
  { at: [-20, 640], bars: [[30, 0, 250, 0], [-40, 46, 210, 1]] },
  { at: [1160, 700], bars: [[0, 0, 230, 0], [50, 46, 260, 1]] },
  { at: [300, -60], bars: [[0, 0, 260, 1], [90, 46, 200, 0]] },
];
export const HumidAir: React.FC<{ humid: number; t: number }> = ({ humid, t }) => (
  <>
    {BANKS.map(({ at, bars }, i) =>
      bars.map(([x, y, len, far], n) => {
        const from = ((i * 3 + n) / (BANKS.length * 3)) * 0.6;
        const k = ss(ramp(humid, from, from + 0.4));
        if (k <= 0) return null;
        const w = len * lerp(0.3, 1, k);
        const cx = at[0] + x + (far ? -14 : 26) * Math.sin(t * 0.9 + i * 1.3 + n * 0.7);
        const h = BAR * k;
        return <rect key={`${i}-${n}`} x={cx - w / 2} y={at[1] + y - h / 2} width={w} height={h} rx={h / 2} fill={c.haze[far]} />;
      }),
    )}
  </>
);
