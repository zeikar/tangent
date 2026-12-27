import React from "react";
import { poster } from "../../style/theme";
import { P } from "./kit";

// Charges: a red + or a blue - disc, and the plain grain a charge is before
// it has a sign. `s` scales it for popping in, `flat` squashes it onto the
// floor.

const { color: c } = poster;
export type SignKind = "+" | "-";

export const Sign: React.FC<{
  at: P;
  r: number;
  sign: SignKind;
  s?: number;
  flat?: number;
  passing?: number; // it may leave the frame after a while: its number, for check-render to follow it
}> = ({ at, r, sign, s = 1, flat = 1, passing }) =>
  s <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s} ${s * flat})`}>
      <circle r={r * 1.1} fill={c.night} />
      <circle r={r} fill={sign === "+" ? c.plus : c.minus} data-see={passing === undefined ? "sign" : "sign-passing"} data-key={passing} />
      <rect x={-r * 0.56} y={-r * 0.14} width={r * 1.12} height={r * 0.28} fill={c.signInk} />
      {sign === "+" ? <rect x={-r * 0.14} y={-r * 0.56} width={r * 0.28} height={r * 1.12} fill={c.signInk} /> : null}
    </g>
  );

// `hollow`: the ring a grain leaves behind. `stretch` pulls it long, upright,
// while it jumps.
export const Grain: React.FC<{ at: P; r: number; hollow?: boolean; s?: number; stretch?: number }> = ({
  at,
  r,
  hollow,
  s = 1,
  stretch = 0,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s * (1 - 0.22 * stretch)} ${s * (1 + 0.35 * stretch)})`}>
      {hollow ? (
        <ellipse rx={r} ry={r * 0.9} fill="none" stroke={c.white} strokeWidth={r / 6} opacity={0.55} strokeDasharray={`${r * 0.375} ${r / 3}`} />
      ) : (
        <>
          <circle r={r * 1.14} fill={c.night} />
          <circle r={r} fill={c.brassLit} data-see="grain" />
        </>
      )}
    </g>
  );
