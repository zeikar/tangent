import React from "react";
import { ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Figure, Piece, Tf } from "./figure";
import { GRIP_WRIST, gripPieces, gripSeat, HAND_WRIST, onHand, pointPieces, sleevePieces } from "./hands";
import { add, along, mixP, P, ss } from "./kit";
import { BACK, throughKey } from "./KeyStage";
import { Cam, LightCut, lightOf, LightSpec, mixCam, View } from "./light";
import { DoorClose, Knob, knobFace, knobRest } from "./set";
import { Charge, inTurn, opensAt, play } from "./shot";
import { Sign } from "./signs";

// The same four charges through a bare fingertip and through a hand round a
// key, one above the other at one scale, always moving at the same time. Spec:
// storyboard.json → components → TouchCompare.

const { color: c } = poster;
const LIGHT: LightSpec = { wedge: [[-300, -200], [600, -200], [700, 1190], [-300, 1262]], mid: [-300, 600] };
const [TIP_X, KNOB_X, KNOB_R] = [655, 862, 132];
const ROWS = { bare: 460, key: 985 } as const;
// Jammed in the fingertip: overlapping, but each bar still to be seen.
const JAM: P[] = [[-72, 10], [-36, -16], [-4, 14], [24, -14]];
// The back of the bare hand, two by two.
const BARE_BACK: P[] = [[-222, -18], [-292, -26], [-232, 48], [-302, 40]];

type RowView = { tf: Tf; knob: P; minus: Charge[]; pieces: Piece[] };
type CompareView = { cam: Cam; rows: RowView[] };

export const compareAt = (el: ElementTimeline, frame: number): CompareView | null => {
  if (opensAt(el, frame) === null) return null;
  const p = el.spec.props;
  const r = p.signR as number;
  let cam = p.cam as Cam;
  const row = (kind: keyof typeof ROWS): RowView => {
    const y = ROWS[kind];
    const tf: Tf = { at: [TIP_X, y + 10], deg: -8, s: 1.12 };
    const knob: P = [KNOB_X, y];
    const sleeve = (wrist: number) => sleevePieces(tf, wrist, [onHand(tf, [-wrist - 300, 40]), [-420, y + 190]]);
    return {
      tf,
      knob,
      minus: [0, 1, 2, 3].map((i) => ({ at: onHand(tf, kind === "bare" ? BARE_BACK[i] : BACK[3 - i]), s: 1, r })),
      pieces:
        kind === "bare" ? [...pointPieces(tf), ...sleeve(HAND_WRIST)] : [...gripPieces(tf), ...sleeve(GRIP_WRIST + 40)],
    };
  };
  const [bare, key] = [row("bare"), row("key")];
  const spot = onHand(bare.tf, [-16, -8]);
  let held = false;
  // Jammed, the four push at each other; parted, they rest.
  const jam = (i: number): P =>
    add(spot, add(JAM[i], held ? [2.4 * Math.sin(frame * 0.8 + i * 1.9), 2.4 * Math.cos(frame * 0.95 + i * 2.3)] : [0, 0]));
  play(el, frame, {
    camera: (a) => void (cam = mixCam(cam, a.params as Cam, phase(a, frame))),
    gather: (a) =>
      [0, 1, 2, 3].forEach((i) => {
        const e = ss(inTurn(a, frame, i, 4, 11));
        const knuckle = onHand(bare.tf, [-190, -40]);
        bare.minus[i].at = along([bare.minus[i].at, knuckle, jam(3 - i)], e);
        key.minus[i].at = mixP(key.minus[i].at, onHand(key.tf, gripSeat(i)), e);
      }),
    hold: () => {
      held = true;
      [0, 1, 2, 3].forEach((i) => (bare.minus[i].at = jam(3 - i)));
    },
    // Both fours land on their knobs on the same frame, two by two.
    pass: (a) =>
      [0, 1, 2, 3].forEach((i) => {
        const e = ss(inTurn(a, frame, i, 4, 17));
        const rest = (q: RowView) => [knobFace(q.knob, KNOB_R), knobRest(q.knob, KNOB_R, i)];
        bare.minus[i].at = along([bare.minus[i].at, onHand(bare.tf, [-2, -8]), ...rest(bare)], e, false);
        key.minus[i].at = along([...throughKey(key.tf, i), ...rest(key)], e, false);
        for (const q of [bare, key]) q.minus[i].r = lerp(r, 34, e);
      }),
  });
  return { cam, rows: [bare, key] };
};

export const TouchCompare: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = compareAt(el, scene.frame);
  if (!v) return null;
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={v.cam}>
        <LightCut
          light={lightOf(LIGHT)}
          dark={
            <>
              <rect x={-100} y={-100} width={VIDEO.width + 200} height={VIDEO.height + 200} fill={c.night} />
              <DoorClose />
            </>
          }
        >
          <rect x={-100} y={-100} width={VIDEO.width + 200} height={VIDEO.height + 200} fill={c.light} />
        </LightCut>
        {/* a slanted bar of night parts the two cases */}
        <path d="M-60 744L1140 687V725L-60 782Z" fill={c.night} />
        {v.rows.map((q, k) => (
          <React.Fragment key={k}>
            <Knob at={q.knob} r={KNOB_R} rim={poster.handRim} line={poster.handLine} />
            <Figure pieces={q.pieces} rim={poster.handRim} line={poster.handLine} />
            {q.minus.map((m, i) => (
              <Sign key={i} at={m.at} r={m.r} s={m.s} sign="-" />
            ))}
          </React.Fragment>
        ))}
      </View>
    </svg>
  );
};
