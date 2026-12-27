import React from "react";
import { ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Figure, Tf } from "./figure";
import { closeHand, gripSeat, onHand } from "./hands";
import { along, clamp, mixP, P, ramp, ss } from "./kit";
import { Cam, LightCut, lightOf, LightSpec, View } from "./light";
import { DoorClose, Glow, Knob, knobFace, knobRest, Spark, SparkSpec } from "./set";
import { Charge, inTurn, opensAt, play } from "./shot";
import { Sign } from "./signs";

// Close on the hand with the key: the fist in the light at the left, the knob
// at the right, dark between them. Spec: storyboard.json → components →
// KeyStage.

const { color: c } = poster;
const KNOB: P = [866, 690];
const KNOB_R = 140;
const TILT = -8;
const S = 1.08; // the hand drawing's scale
const LIGHT: LightSpec = { wedge: [[-200, -100], [560, -100], [700, 1190], [-200, 1258]], mid: [-200, 600] };
const HOME: Cam = { x: 540, y: 800, zoom: 1 };
// The four - on the ball of the thumb by the wrist, clear of the closing
// fingers, index finger's first.
export const BACK: P[] = [[-380, 18], [-443, 54], [-384, 96], [-446, 132]];
// The four leaving a gripping hand, `t` 0..1 for all of them at once: side by
// side, each straight from its own finger to its own place on the metal, all
// there on the same frame; from then on along the key, together, and over to
// their places on the knob. `r` is their size on the hand, by the scale `s`.
const ENTRY = [-84, -124, -164, -204]; // on the key, by finger: as far apart as they sit, so the ways run parallel
export const ENTERED = 0.45;
export const throughKey = (tf: Tf, i: number, t: number, face: P, rest: P, r: number): { at: P; r: number } => {
  const s = tf.s ?? 1;
  const entry = onHand(tf, [ENTRY[i], 0]);
  const small = 17 * s;
  if (t < ENTERED) {
    const u = ss(t / ENTERED);
    return { at: mixP(onHand(tf, gripSeat(i)), entry, u), r: lerp(r, small, u) };
  }
  const u = (t - ENTERED) / (1 - ENTERED);
  return { at: along([entry, onHand(tf, [-8, 0]), face, rest], ss(u), false), r: lerp(small, 34, ss(ramp(u, 0.6, 1))) };
};

type KeyView = { tf: Tf; grip: number; minus: Charge[]; spark: SparkSpec };

export const keyAt = (el: ElementTimeline, frame: number): KeyView | null => {
  if (opensAt(el, frame) === null) return null;
  const p = el.spec.props;
  if (p.minus > BACK.length) throw new Error(`KeyStage ${el.spec.id}: "minus" is ${p.minus}, but the hand has room for ${BACK.length}, one to a finger`);
  let tip = p.tip as P;
  let grip = p.grip as number;
  const spark: SparkSpec = { a: tip, b: knobFace(KNOB, KNOB_R), seed: 3, power: 0 };
  play(el, frame, {
    squeeze: (a) => void (grip = lerp(grip, 1, phase(a, frame))),
    reach: (a) => void (tip = mixP(tip, a.params.tip, phase(a, frame))),
    ...Object.fromEntries(["spread", "spark", "discharge"].map((k) => [k, () => {}])),
  });
  const tf: Tf = { at: tip, deg: TILT, s: S };
  const minus: Charge[] = Array.from({ length: p.minus as number }, (_, i) => ({ at: onHand(tf, BACK[i]), s: 1, r: p.signR }));
  play(el, frame, {
    ...Object.fromEntries(["squeeze", "reach"].map((k) => [k, () => {}])),
    spread: (a) =>
      minus.forEach((m, i) => {
        m.at = mixP(m.at, onHand(tf, gripSeat(i)), ss(inTurn(a, frame, i, 4, 14)));
      }),
    // One short spark: on in 3 frames, off over the last 5, one shape a `sparkEvery`.
    spark: (a) => {
      spark.a = tip;
      spark.seed = 3 + Math.floor((frame - a.from) / poster.sparkEvery);
      spark.power = Math.min(clamp((frame - a.from + 1) / 3), 1 - ss(ramp(frame, a.to - 5, a.to)));
    },
    discharge: (a) =>
      minus.forEach((m, i) => {
        const q = throughKey(tf, i, ramp(frame, a.from, a.to), spark.b, knobRest(KNOB, KNOB_R, i), p.signR);
        [m.at, m.r] = [q.at, q.r];
      }),
  });
  return { tf, grip, minus, spark };
};

export const KeyStage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = keyAt(el, scene.frame);
  if (!v) return null;
  const { tf, grip, minus, spark } = v;
  const w = (p: P) => onHand(tf, p);
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <View cam={HOME}>
        <LightCut
          light={lightOf(LIGHT)}
          dark={
            <>
              <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
              <DoorClose />
            </>
          }
        >
          <rect width={VIDEO.width} height={VIDEO.height} fill={c.light} />
        </LightCut>
        <Glow at={mixP(spark.a, spark.b, 0.5)} r={230} power={spark.power} />
        <Knob at={KNOB} r={KNOB_R} rim={poster.handRim} line={poster.handLine} spark={spark.power} />
        <Figure
          pieces={closeHand("key", tf, [w([-800, 150]), [-420, 1100]], grip)}
          rim={poster.handRim}
          line={poster.handLine}
        />
        {minus.map((m, i) => (
          <Sign key={i} at={m.at} r={m.r} s={m.s} sign="-" />
        ))}
        <Spark {...spark} w={18} />
      </View>
    </svg>
  );
};
