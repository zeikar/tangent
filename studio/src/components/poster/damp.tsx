import React from "react";
import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { P, ramp, ss } from "./kit";

// Water in the shoe close-up on a humid day: the film a charge can leave along,
// and beads standing on it.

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

// Beads of water standing on the wet shoe and rug, still: [x, y, r] from the
// sole's bottom under the heel, clear of the signs. They dry up one by one.
// prettier-ignore
const BEADS: (readonly [number, number, number])[] = [
  [92, -172, 14], [318, -150, 12], [204, -214, 10], [-72, 60, 15], [644, 70, 14], [420, 128, 11],
];
export const Beads: React.FC<{ at: P; s: number; wet: number }> = ({ at, s, wet }) => (
  <>
    {BEADS.map(([x, y, r], i) => {
      const from = (0.5 * ((i * 4) % BEADS.length)) / BEADS.length;
      const k = ss(ramp(wet, from, from + 0.4));
      return k <= 0 ? null : (
        <g key={i} transform={`translate(${at[0] + x * s} ${at[1] + y * s}) scale(${k * s})`}>
          <ellipse rx={r * 1.1 + 2.5} ry={r * 0.9 + 2.5} fill={c.night} />
          <ellipse rx={r * 1.1} ry={r * 0.9} fill={c.water} />
          <circle cx={r * 0.34} cy={-r * 0.3} r={r * 0.3} fill={c.signInk} />
        </g>
      );
    })}
  </>
);
