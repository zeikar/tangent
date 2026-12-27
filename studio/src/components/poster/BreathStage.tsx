import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { bump, ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { font, poster, type, VIDEO } from "../../style/theme";
import { airAt, AirView, CM, endAt, Grain, LEAN } from "./air";
import { Pose, poseAt, world } from "./body";
import { breather, lipsAt } from "./breath";
import { Child, headPoint, Lips, LIPS_AT } from "./child";
import { Figure, Tf } from "./figure";
import { onHand, palmPieces, palmWrist } from "./hands";
import { add, clamp, curve, mixP, mul, P, poly, ramp, rng, ss, tube } from "./kit";
import { Cam, Light, lightOf, lit, mixCam, toScreen, View } from "./light";
import { opensAt, play } from "./shot";

// The child blowing on their own hand: face, breath, the room's air and the
// palm in one picture. World units, the origin at the front of the pushed-out
// lips, x toward the hand. Spec: storyboard.json → components → BreathStage.

const { color: c } = poster;

type Wisp = { d: string; s: number };
export type BreathView = {
  cam: Cam;
  light: Light;
  pose: Pose;
  lips: Lips;
  hand: number; // world units from the lips to the edge of the palm
  warmth: number; // 0..1
  color: number; // 0..1
  air: AirView;
  plain: AirView; // the same without color: other grains only where a loop closes
  label: { text: string; on: number };
  swell: { room: number; atHand: number }; // sizes
  wisps: Wisp[];
};

const handAt = (el: ElementTimeline, frame: number) =>
  el.actions.filter((a) => a.action === "hand").reduce((v, a) => lerp(v, a.params.to * CM, phase(a, frame)), el.spec.props.hand * CM);
// Up to its end with the action, then back to rest.
const drawnAt = (el: ElementTimeline, frame: number) =>
  Math.max(0, ...el.actions.filter((a) => a.action === "drawIn").map((a) => ss(ramp(frame, a.from, a.to)) * (1 - ss(ramp(frame, a.to, a.to + 24)))));
const windAt = (el: ElementTimeline, frame: number) =>
  el.actions.reduce((v, a) => (a.action === "wind" ? lerp(v, a.params.on ? 1 : 0, phase(a, frame)) : a.action === "stop" ? v * (1 - phase(a, frame)) : v), 0);

export const breathAt = (el: ElementTimeline, frame: number): BreathView | null => {
  const opens = opensAt(el, frame);
  if (opens === null) return null;
  const p = el.spec.props;
  let cam = p.cam as Cam;
  const light = lightOf(p.light);
  let warmth = p.warmth as number;
  let color = p.color as number;
  const swell = { room: 1, atHand: 1 };
  const wisps: Wisp[] = [];
  const label = { text: "", on: 0 };
  const hand = handAt(el, frame);
  const none = () => {};
  play(el, frame, {
    camera: (a) => void (cam = mixCam(cam, a.params as Cam, phase(a, frame))),
    warm: (a) => void (warmth = lerp(warmth, a.params.to, phase(a, frame))),
    setColor: (a) => void (color = lerp(color, a.params.to, phase(a, frame))),
    room: (a) => void (swell.room = 1 + 0.5 * bump(a, frame)),
    atHand: (a) => void (swell.atHand = 1 + 0.22 * bump(a, frame)),
    peel: (a) => {
      warmth = lerp(warmth, 0.15, phase(a, frame));
      wisps.push(...wispsAt(a.from, a.to, frame, hand));
    },
    label: (a) => {
      if (a.params.on) label.text = a.params.text;
      label.on = lerp(label.on, a.params.on ? 1 : 0, phase(a, frame));
    },
    pose: none, blow: none, advance: none, stop: none, drawIn: none, wind: none, hand: none,
  });
  const air = airAt(el, frame, { hand: (f) => handAt(el, f), drawn: (f) => drawnAt(el, f), wind: (f) => windAt(el, f) });
  return {
    cam, light, warmth, color, hand, swell, wisps, label, air,
    pose: poseAt(breather(el), frame - opens),
    lips: lipsAt(el, frame),
    plain: endAt(el, frame, hand) ?? air,
  };
};

// ---------------------------------------------------------------- the warmth taken off

const handTf = (x: number): Tf => ({ at: [x, 0], deg: LEAN, s: 1 });
// Heat leaving the hand is drawn as the usual wavy lines, in the tone of the spot
// they come from: out of it one after another, toward the edge the air runs by,
// and off with the air along the palm. Not in grains or in the breath's orange,
// which would be breath, or drops.
const WISPS = 9;
const wispsAt = (from: number, to: number, frame: number, x: number): Wisp[] => {
  const r = rng(47);
  const tf = handTf(x);
  return Array.from({ length: WISPS }, (_, i) => {
    const [spot, phase, up] = [r(), r() * 6.28, i % 3 !== 2];
    const t = frame - (from + ((to - from) * i) / WISPS);
    if (t < 0) return [];
    const gone = 1.1 * t + 0.045 * t * t;
    // from the spot to the edge, then along it a little in front of the skin
    const way = (q: number): P => [lerp(3, up ? -17 : -11, ss(clamp(q / 34))) - (up ? 0.1 * Math.max(0, q - 40) : 0), up ? 20 * spot + 4 - q : 14 + 14 * spot + q];
    const end = up ? ramp(gone, 96, 140) : ramp(gone, 40, 70);
    if (end >= 1) return [];
    const long = 18 + 8 * ss(clamp(t / 14));
    const pts = Array.from({ length: 9 }, (_, k): P => {
      const q = gone + long * (k / 8 - 0.5);
      return onHand(tf, add(way(q), [3.2 * Math.sin(q / 4 + phase), 0]));
    });
    return [{ d: curve(pts), s: ss(clamp((t + 1) / 8)) * (1 - ss(end)) }];
  }).flat();
};

// ---------------------------------------------------------------- drawing

const R = 3; // a grain
// `plain`: the breath before the answer, its own grains in off-white and nothing of
// the room; it is there as far as the color is not.
const Grains: React.FC<{ grains: Grain[]; color: number; plain?: Grain[]; swell?: (g: Grain) => number }> = ({ grains, color, plain, swell = () => 1 }) => {
  const drawn = (g: Grain, i: number, fill: string) => {
    const speed = Math.hypot(...g.v);
    const long = 1 + Math.min(1.6, g.long * Math.max(0, speed - 2.5));
    const r = R * g.s * swell(g);
    return r < 0.12 ? null : (
      <ellipse
        key={i}
        rx={r * long}
        ry={r / long ** 0.25}
        fill={fill}
        transform={`translate(${g.at[0].toFixed(3)} ${g.at[1].toFixed(3)}) rotate(${long > 1.01 ? ((Math.atan2(g.v[1], g.v[0]) * 180) / Math.PI).toFixed(2) : 0})`}
      />
    );
  };
  return (
    <>
      {plain && color < 1 ? <g opacity={0.75 * (1 - color)}>{plain.map((g, i) => (g.blue ? null : drawn(g, i, c.white)))}</g> : null}
      {color > 0 ? <g opacity={color}>{grains.map((g, i) => drawn(g, i, g.blue ? c.room : c.breath))}</g> : null}
    </>
  );
};

// The near arm: from the shoulder to a low elbow and up to the wrist. It is
// longer than the wide shots' rig, whose arm reaches about half way.
const sleeve = (pose: Pose, shift: P, tf: Tf) => {
  const sh = add(world(pose.shoulder.n), shift);
  const w = palmWrist(tf);
  const near = clamp(1 - (tf.at[0] - CM) / (14 * CM));
  const elbow: P = [w[0] - 34 - 6 * near, w[1] + 122];
  // two tubes, or the sharp bend would tear a hole
  const arm = [tube([add(sh, [0, 6]), mixP(sh, elbow, 0.55), elbow], [34, 36, 37]), tube([elbow, mixP(elbow, w, 0.4), mixP(w, elbow, 0.3)], [37, 33, 30])];
  return { arm, w, elbow };
};

// The child and what is still in the mouth, which the lips cut; what is out of
// it is drawn later, over the hand. The lips stay where the breath starts.
const INSIDE = (g: Grain) => g.at[0] < 0;
const OUTSIDE = (g: Grain) => g.at[0] >= 0;
type Blown = Pick<BreathView, "pose" | "lips" | "color" | "air" | "plain">;
const shiftOf = (pose: Pose) => mul(headPoint(pose, LIPS_AT), -1);
export const Blower: React.FC<Blown & { rim: number }> = ({ pose, lips, color, air, plain, rim }) => {
  const shift = shiftOf(pose);
  return (
    <>
      <Grains grains={air.air.filter(INSIDE)} plain={plain.air.filter(INSIDE)} color={color} />
      <g transform={`translate(${shift[0]} ${shift[1]})`}>
        <Child pose={pose} look={{ lips }} arms={false} rim={rim} />
      </g>
      <rect x={-14} y={-18} width={14} height={36} fill="none" data-see="lips" />
    </>
  );
};
export const Breath: React.FC<Pick<Blown, "color" | "air" | "plain"> & { swell?: (g: Grain) => number }> = ({ color, air, plain, swell }) => (
  <Grains grains={air.air.filter(OUTSIDE)} plain={plain.air.filter(OUTSIDE)} color={color} swell={swell} />
);
// Rims about as wide on screen however close the camera is.
export const rimAt = (cam: Cam) => (2.3 / cam.zoom) ** 0.8;
// Flat night under the picture, for the captions: it belongs to the screen,
// whatever the camera does.
export const CaptionNight: React.FC = () => <path d={`M0 1235L${VIDEO.width} 1262V${VIDEO.height}H0Z`} fill={c.night} />;

export const BreathStage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const { durationInFrames } = useVideoConfig();
  // the last shot has no exit; it ends with the short, which a loop counts back from
  const shot = useMemo(() => ({ ...el, end: Math.min(el.end, durationInFrames) }), [el, durationInFrames]);
  const v = breathAt(shot, scene.frame);
  return v ? <Picture {...v} /> : null;
};

const Picture: React.FC<BreathView> = ({ cam, light, pose, lips, hand, warmth, color, air, plain, swell, wisps, label }) => {
  const tf = handTf(hand);
  const rim = rimAt(cam);
  const { arm, w, elbow } = sleeve(pose, shiftOf(pose), tf);
  // The room's grains lie in the dark only: on the light they made a pattern, and
  // cut by the hair, which is as dark as the night, crumbs.
  const inHair = ([x, y]: P) => x < 52 && y < -84;
  const dark = air.room.filter((g) => !inHair(g.at) && !lit(light, g.at) && !lit(light, add(g.at, [6, -2])) && !lit(light, add(g.at, [0, -7])));
  const swells = (g: Grain) => (g.blue ? 1 + (swell.atHand - 1) * g.near : 1) * (g.near ? 1 : g.blue ? swell.room : 1);
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={cam}>
        <path d={poly(light)} fill={c.light} />
        <Grains grains={dark} color={color} swell={() => swell.room} />
        <Blower {...{ pose, lips, color, air, plain, rim }} />
        <Figure pieces={arm.map((d) => ({ d, fill: c.sleeve, noLine: true }))} rim={poster.rim * rim} line={0} />
        <Figure pieces={palmPieces(tf, warmth * color)} rim={poster.rim * rim} line={poster.line * rim * 0.9} />
        <Cuff w={w} elbow={elbow} rim={rim} />
        <g opacity={color}>
          {wisps.map((q, i) => (
            <path key={i} d={q.d} fill="none" stroke={c.warmSkin[2]} strokeWidth={3.8 * q.s} strokeLinecap="round" opacity={q.s} />
          ))}
        </g>
        <Breath {...{ color, air, plain }} swell={swells} />
      </View>
      <CaptionNight />
      {label.on > 0 ? <GapLabel cam={cam} hand={hand} text={label.text} on={label.on} /> : null}
    </svg>
  );
};
// How far the hand is from the lips: two upright ticks at the gap itself, over
// the breath, and the same pair beside its measure, clear of the hand.
const [TICK, TICK_WIDTH] = [40, 6]; // px
const GapLabel: React.FC<{ cam: Cam; hand: number; text: string; on: number }> = ({ cam, hand, text, on }) => {
  const [from, to, top] = [toScreen(cam, [0, 0])[0], toScreen(cam, [hand, 0])[0], toScreen(cam, [0, -28])[1]];
  const at: P = [825, 785];
  const wide = 34; // half the pair beside the text
  const tick = (x: number, y: number) => `M${x.toFixed(2)} ${y.toFixed(2)}v${TICK}`;
  const y = at[1] - 62;
  return (
    <g opacity={on} stroke={c.white} strokeWidth={TICK_WIDTH} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={tick(from, top) + tick(to, top)} data-see="ticks" />
      <path d={`${tick(at[0] - wide, y - TICK)}${tick(at[0] + wide, y - TICK)}M${at[0] - wide + 12} ${y - TICK / 2}H${at[0] + wide - 12}m-9 -9l9 9l-9 9M${at[0] - wide + 21} ${y - TICK / 2 - 9}l-9 9l9 9`} />
      <text x={at[0]} y={at[1]} textAnchor="middle" fill={c.white} stroke="none" fontFamily={font.sans} fontSize={type.label.fontSize} fontWeight={type.label.fontWeight} data-see="label">
        {text}
      </text>
    </g>
  );
};
// The end of the sleeve, round the wrist.
const Cuff: React.FC<{ w: P; elbow: P; rim: number }> = ({ w, elbow, rim }) => {
  const deg = (Math.atan2(w[1] - elbow[1], w[0] - elbow[0]) * 180) / Math.PI;
  return <Figure pieces={[{ d: tube([[-26, 0], [-12, 0], [4, 0]], [29.5, 29.5, 29.5], true), tf: { at: w, deg }, fill: c.sleeve }]} rim={poster.rim * rim} line={poster.line * rim * 0.9} />;
};
