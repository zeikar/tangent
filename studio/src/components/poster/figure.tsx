import React from "react";
import { poster } from "../../style/theme";
import { P, useSafeId } from "./kit";

// The poster look's line system: a figure is a stack of flat pieces.

const { color: c } = poster;

export type Tf = { at: P; deg?: number; s?: number };
export const tfOf = (t?: Tf) =>
  t ? `translate(${t.at[0].toFixed(4)} ${t.at[1].toFixed(4)}) rotate(${(t.deg ?? 0).toFixed(4)}) scale(${t.s ?? 1})` : undefined;

export type Piece = {
  d: string;
  fill: string;
  tf?: Tf;
  clip?: string; // only what lies inside this shape is drawn, in the piece's own units
  in?: React.ReactNode; // drawn inside it, clipped
  over?: React.ReactNode; // drawn on it, not clipped
  edge?: number; // a thin line round it where it lies on the rest of the figure (share of `line`)
  free?: boolean; // that line runs on where it stands clear of the figure
  stroke?: number; // `d` is a line drawn inside the figure, this wide (share of twice `line`), not a shape
  noRim?: boolean;
  noLine?: boolean; // no dark line of its own: it blends into what it lies on
  see?: string; // data-see: a part the viewer must be able to see (check-render)
};

// The whole silhouette shifted toward the light shows as an off-white rim;
// shifted away from it, as a dark line. Both swell and taper with the contour.
// `outline`: the dark line runs round the whole figure only; otherwise every
// piece has its own. `shade` 0..1 is how far it is out of the light: every
// color goes that far to the night, none to black.
export const Figure: React.FC<{
  pieces: Piece[];
  rim: number;
  line: number;
  toward?: P;
  outline?: boolean;
  shade?: number;
}> = ({ pieces, rim, line, toward = poster.toward, outline, shade = 0 }) => {
  const id = useSafeId();
  const shift = (k: number) => `translate(${(toward[0] * k).toFixed(4)} ${(toward[1] * k).toFixed(4)})`;
  const cut = (p: Piece, i: number) => (p.clip ? `url(#${id}-cut-${i})` : undefined);
  const flat = (fill: string, rims = false) =>
    pieces.map((p, i) => (p.stroke || (rims && p.noRim) ? null : <path key={i} d={p.d} transform={tfOf(p.tf)} fill={fill} clipPath={cut(p, i)} />));
  return (
    <g>
      {pieces.map((p, i) =>
        p.clip ? (
          <clipPath key={i} id={`${id}-cut-${i}`}>
            <path d={p.clip} />
          </clipPath>
        ) : null,
      )}
      <g transform={shift(rim)}>{flat(c.white, true)}</g>
      {outline ? <g transform={shift(-line)}>{flat(c.night)}</g> : null}
      {pieces.map((p, i) => (
        <g key={i}>
          {outline || p.stroke || p.noLine ? null : (
            <g transform={shift(-line)}>
              <path d={p.d} transform={tfOf(p.tf)} fill={c.night} clipPath={cut(p, i)} />
            </g>
          )}
          {p.edge ? (
            <>
              <clipPath id={`${id}-on-${i}`}>
                {pieces.slice(0, i).map((q, k) => (q.stroke ? null : <path key={k} d={q.d} transform={tfOf(q.tf)} />))}
              </clipPath>
              <g clipPath={p.free ? undefined : `url(#${id}-on-${i})`}>
                <path d={p.d} transform={tfOf(p.tf)} fill="none" stroke={c.night} strokeWidth={(p.edge * line * 2) / (p.tf?.s ?? 1)} strokeLinejoin="round" />
              </g>
            </>
          ) : null}
          <g transform={tfOf(p.tf)}>
            {p.stroke ? (
              <path d={p.d} fill="none" stroke={c.night} strokeWidth={(p.stroke * line * 2) / (p.tf?.s ?? 1)} strokeLinecap="round" />
            ) : (
              <path d={p.d} fill={p.fill} data-see={p.see} clipPath={cut(p, i)} />
            )}
            {p.in ? (
              <>
                <clipPath id={`${id}-${i}`}>
                  <path d={p.d} />
                </clipPath>
                <g clipPath={`url(#${id}-${i})`}>{p.in}</g>
              </>
            ) : null}
            {p.over}
          </g>
        </g>
      ))}
      {shade > 0 ? (
        <g opacity={shade}>
          <g transform={shift(rim)}>{flat(c.night, true)}</g>
          {flat(c.night)}
        </g>
      ) : null}
    </g>
  );
};
