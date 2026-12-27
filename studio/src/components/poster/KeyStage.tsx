import React from "react";
import { ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Figure, Tf } from "./figure";
import { closeHand, gripSeat, onHand } from "./hands";
import { add, along, clamp, mixP, P, ramp, ss } from "./kit";
import { Cam, LightCut, lightOf, LightSpec, View } from "./light";
import { DoorClose, Glow, Knob, knobFace, knobRest, Spark, SparkSpec } from "./set";
import { hill, through } from "./motion";
import { carriedOn, Charge, inTurn, landsAt, opensAt, play, settle } from "./shot";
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
// The four leaving a gripping hand, `t` 0..1 for all of them at once: each
// sinks in at its own finger, where the skin holds the metal; they come out
// together on the blade, clear of the hand, and go along it and over to their
// places on the knob. None crosses another finger, and all four can always be
// seen. `r` is their size on the
// hand, by the scale `s`.
const OUT = [-42, -75, -108, -141]; // on the blade, by finger
export const SUNK = 0.3;
const OUT_BY = 0.48;
export const throughKey = (tf: Tf, i: number, t: number, face: P, rest: P, r: number): Charge => {
  if (t < SUNK) return { at: onHand(tf, gripSeat(i)), r, s: lerp(1, 0.35, ss(t / SUNK)) };
  const out = onHand(tf, [OUT[i], 0]);
  const small = 15 * (tf.s ?? 1);
  if (t < OUT_BY) return { at: out, r: small, s: lerp(0.35, 1, ss(ramp(t, SUNK, OUT_BY))) };
  const u = ramp(t, OUT_BY, 1);
  return { at: along([out, onHand(tf, [-8, 0]), face, rest], ss(u), false), r: lerp(small, 34, ss(ramp(u, 0.6, 1))), s: 1 };
};

// A held-out hand is never quite still. How far `t` frames in it is from its
// place, in px.
export const drift = (t: number): P => [1.6 * Math.sin(t * 0.083), 2.4 * Math.sin(t * 0.061 + 1)];
// The spark's kick, by frames from it: back, a little too far forward, still.
const KICK = through([[-1, 0], [2, 1], [7, -0.22], [13, 0.06], [19, 0]]);

type KeyView = { cam: Cam; tf: Tf; grip: number; minus: Charge[]; spark: SparkSpec };

export const keyAt = (el: ElementTimeline, frame: number): KeyView | null => {
  if (opensAt(el, frame) === null) return null;
  const p = el.spec.props;
  if (p.minus > BACK.length) throw new Error(`KeyStage ${el.spec.id}: "minus" is ${p.minus}, but the hand has room for ${BACK.length}, one to a finger`);
  let tip = p.tip as P;
  let grip = p.grip as number;
  let deg = TILT;
  let s = S;
  const spark: SparkSpec = { a: tip, b: knobFace(KNOB, KNOB_R), seed: 3, power: 0 };
  play(el, frame, {
    // Closed, the fist tightens once more and lets off a little.
    squeeze: (a) => {
      grip = lerp(grip, 1, phase(a, frame));
      const tight = hill(frame, a.to - 5, a.to + 2, a.to + 4, a.to + 14);
      deg -= 2.6 * tight;
      s *= 1 - 0.022 * tight;
    },
    // It draws back a little before it goes.
    reach: (a) => {
      const u = ramp(frame, a.from, a.to);
      tip = mixP(tip, a.params.tip, phase(a, frame) - 0.34 * hill(u, 0, 0.22, 0.24, 0.6));
    },
    ...Object.fromEntries(["spread", "spark", "discharge"].map((k) => [k, () => {}])),
  });
  const kick = el.actions.reduce((k, a) => (a.action === "spark" ? k + KICK(frame - a.from) : k), 0);
  tip = add(add(tip, drift(frame - el.start)), [-13 * kick, -6 * kick]);
  const tf: Tf = { at: tip, deg: deg + 2.4 * kick, s };
  const minus: Charge[] = Array.from({ length: p.minus as number }, (_, i) => ({ at: onHand(tf, BACK[i]), s: 1, r: p.signR }));
  play(el, frame, {
    ...Object.fromEntries(["squeeze", "reach"].map((k) => [k, () => {}])),
    spread: (a) =>
      minus.forEach((m, i) => {
        m.at = mixP(m.at, onHand(tf, gripSeat(i)), ss(inTurn(a, frame, i, 4, 14)));
        m.s = settle(frame - landsAt(a, i, 4, 14), 0.5).s;
      }),
    // One short spark: on in 3 frames, off over the last 5, one shape a `sparkEvery`.
    spark: (a) => {
      spark.a = tip;
      spark.seed = 3 + Math.floor((frame - a.from) / poster.sparkEvery);
      spark.power = Math.min(clamp((frame - a.from + 1) / 3), 1 - ss(ramp(frame, a.to - 5, a.to)));
    },
    discharge: (a) =>
      minus.forEach((_, i) => {
        const q = throughKey(tf, i, ramp(frame, a.from, a.to), spark.b, knobRest(KNOB, KNOB_R, i), p.signR);
        minus[i] = { ...q, s: q.s * settle(frame - a.to, 0.7).s };
      }),
  });
  return { cam: carriedOn(HOME, el, frame), tf, grip, minus, spark };
};

export const KeyStage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = keyAt(el, scene.frame);
  if (!v) return null;
  const { cam, tf, grip, minus, spark } = v;
  const w = (p: P) => onHand(tf, p);
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={cam}>
        <LightCut
          light={lightOf(LIGHT)}
          dark={<DoorClose knob={KNOB} r={KNOB_R} />}
        >
          <rect x={-200} y={-200} width={VIDEO.width + 400} height={VIDEO.height + 400} fill={c.light} />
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
