import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { bump, ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { font, poster, type, VIDEO } from "../../style/theme";
import { airAt, AirView, CM, endAt, Grain, LEAN } from "./air";
import { Pose, poseAt, world } from "./body";
import { breather, lipsAt } from "./breath";
import { Child, headPoint } from "./child";
import { Figure, Tf } from "./figure";
import { onHand, palmEdge, palmPieces, palmWrist } from "./hands";
import { add, clamp, mixP, mul, P, poly, ramp, ss, tube } from "./kit";
import { Cam, Light, lightOf, lit, mixCam, toScreen, View } from "./light";
import { opensAt, play } from "./shot";
import { Lips, LIPS_AT } from "./softHead";

// The child blowing on their own hand: face, breath, the room's air and the
// palm in one picture. World units, the origin at the front of the pushed-out
// lips, x toward the hand. Spec: storyboard.json → components → BreathStage.

const { color: c } = poster;

type Wisp = { pts: P[]; d: string; s: number }; // a line of heat, how far it is there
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
    atHand: (a) => void (swell.atHand = 1 + 0.4 * bump(a, frame)),
    peel: (a) => {
      warmth = lerp(warmth, 0.15, phase(a, frame));
      wisps.push(...wispsAt(a.from, frame, hand));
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
    plain: endAt(el, frame, handAt(el, Infinity)) ?? air,
  };
};

// ---------------------------------------------------------------- the warmth taken off

const handTf = (x: number): Tf => ({ at: [x, 0], deg: LEAN, s: 1 });
// Heat leaving the hand: long thin lines, one after another, that set out from
// the edge of the palm over the breath, part from it, and go up past the
// fingertips into the dark. Each has a lane of its own, the first one furthest
// out, so they never touch. In the warm spot's tone: not grains, not the breath's
// orange. They come up as they part from the skin, or the first bit is a thorn on it.
const WISPS = [
  { y: -32, out: 18 },
  { y: -47, out: 10 },
  { y: -61, out: 2.5 },
];
const WISP = { long: 78, wide: 1.5, every: 17 }; // world units, half its width, frames
const wispsAt = (from: number, frame: number, x: number): Wisp[] =>
  WISPS.flatMap(({ y, out }, i) => {
    const t = frame - from - WISP.every * i;
    const head = 2.6 * t + 0.05 * t * t;
    const gone = ss(ramp(head, 130, 190));
    if (t <= 0 || gone >= 1) return [];
    const long = Math.min(WISP.long, head);
    const n = 14;
    // up along the fingers from its place on the skin; the wave comes with the height
    const at = (q: number): P => {
      const up = y - q;
      const free = ss(clamp(q / 52));
      return onHand(handTf(x), [palmEdge(up < -60 ? -60 : up) - 1.5 - out * free + 3.4 * free * Math.sin((up + 47) / 17), up]);
    };
    const pts = Array.from({ length: n + 1 }, (_, k) => at(head - long + (long * k) / n));
    return [{ pts, d: tube(pts, pts.map((_, k) => 0.12 + WISP.wide * Math.sin((Math.PI * k) / n) ** 0.8)), s: ss(ramp(head, 10, 52)) * (1 - gone) }];
  });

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

// The near arm: two lengths that never change, longer than the wide shots' rig,
// whose arm reaches about half way. The elbow is where they meet, bent down,
// mostly under the picture's edge.
const [UPPER, FORE] = [262, 224];
const sleeve = (pose: Pose, shift: P, tf: Tf) => {
  const sh = add(add(world(pose.shoulder.n), shift), [0, 6]);
  const w = palmWrist(tf);
  const [dx, dy] = [w[0] - sh[0], w[1] - sh[1]];
  const d = Math.min(Math.hypot(dx, dy), UPPER + FORE - 1);
  const bend = Math.atan2(dy, dx) + Math.acos((UPPER ** 2 + d ** 2 - FORE ** 2) / (2 * UPPER * d));
  const elbow = add(sh, [UPPER * Math.cos(bend), UPPER * Math.sin(bend)]);
  // two tubes, or the sharp bend would tear a hole
  const arm = [tube([sh, mixP(sh, elbow, 0.5), elbow], [34, 36, 36]), tube([elbow, mixP(elbow, w, 0.5), mixP(w, elbow, 0.1)], [36, 32, 29])];
  return { arm, w, elbow };
};

// The child; the lips stay where the breath starts.
const shiftOf = (pose: Pose) => mul(headPoint(pose, LIPS_AT), -1);
export const Blower: React.FC<{ pose: Pose; lips: Lips; rim: number }> = ({ pose, lips, rim }) => {
  const shift = shiftOf(pose);
  return (
    <>
      <g transform={`translate(${shift[0]} ${shift[1]})`}>
        <Child pose={pose} look={{ lips }} arms={false} rim={rim} />
      </g>
      <rect x={-14} y={-18} width={14} height={36} fill="none" data-see="lips" />
    </>
  );
};
// The breath, drawn before the child, so that the lips cover what has not left them.
// In an open mouth, which is as dark as the night, its grains would be crumbs: they
// come up as they pass the lips.
export const Breath: React.FC<Pick<BreathView, "color" | "air" | "plain" | "lips"> & { swell?: (g: Grain) => number }> = ({ color, air, plain, lips, swell = () => 1 }) => {
  const [from, to] = [lerp(-2, -13, lips.haa), lerp(2.5, -3, lips.haa)]; // the front of the pursed lips; of the open mouth's, which lie further back
  return <Grains grains={air.air} plain={plain.air} color={color} swell={(g) => swell(g) * ss(ramp(g.at[0], from, to))} />;
};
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
  // keyed by the frame, so that each is drawn whole: a tile redrawn in part has
  // slightly other edges, and two renders would differ (see also LightCut)
  return v ? <Picture key={scene.frame} {...v} /> : null;
};

const Picture: React.FC<BreathView> = ({ cam, light, pose, lips, hand, warmth, color, air, plain, swell, wisps, label }) => {
  const tf = handTf(hand);
  const rim = rimAt(cam);
  const { arm, w, elbow } = sleeve(pose, shiftOf(pose), tf);
  // The room's grains lie in the dark only: on the light they made a pattern, and
  // cut by the hair, which is as dark as the night, crumbs.
  const inHair = ([x, y]: P) => x < 12 && y < -60;
  const dark = air.room.filter((g) => !inHair(g.at) && !lit(light, g.at) && !lit(light, add(g.at, [6, -2])) && !lit(light, add(g.at, [0, -7])));
  // none behind a line of heat, where it would sit on it like a bead
  const clear = (g: Grain) => Math.min(1, ...wisps.map(({ pts, s }) => 1 - s * (1 - ramp(Math.min(...pts.map((q) => Math.hypot(q[0] - g.at[0], q[1] - g.at[1]))), 5, 11))));
  // and none in the label's bracket
  const swells = (g: Grain) => (1 - label.on * ramp(g.at[1], GAP.from - 10, GAP.from - 4)) * (g.blue ? 1 + (swell.atHand - 1) * g.near : 1) * (g.near ? 1 : g.blue ? swell.room : 1);
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={cam}>
        <path d={poly(light)} fill={c.light} />
        <Grains grains={dark} color={color} swell={(g) => swell.room * clear(g)} />
        <Breath {...{ color, air, plain, lips }} swell={swells} />
        <Blower {...{ pose, lips, rim }} />
        <Figure pieces={arm.map((d) => ({ d, fill: c.sleeve, noLine: true }))} rim={poster.rim * rim} line={0} />
        <Figure pieces={palmPieces(tf, warmth * color)} rim={poster.rim * rim} line={poster.line * rim * 0.9} />
        <Cuff w={w} elbow={elbow} rim={rim} />
        <g opacity={color}>
          {wisps.map((q, i) => (
            <path key={i} d={q.d} fill={c.warmSkin} opacity={q.s} />
          ))}
        </g>
      </View>
      <CaptionNight />
      {label.on > 0 ? <GapLabel cam={cam} hand={hand} text={label.text} on={label.on} /> : null}
    </svg>
  );
};
// How far the hand is from the lips: a short bracket right under the gap, as wide
// (`off`: a little to the left, clear of the ball of the hand), and the measure
// right below, in the dark under the chin.
const GAP = { from: 25, to: 37, off: 2.6, width: 6, text: [-105, 77] }; // world units under the breath; px; px from the foot's middle
const GapLabel: React.FC<{ cam: Cam; hand: number; text: string; on: number }> = ({ cam, hand, text, on }) => {
  const [a, b] = [toScreen(cam, [-GAP.off, GAP.from]), toScreen(cam, [hand - 2.6 - GAP.off, GAP.to])];
  const at: P = [(a[0] + b[0]) / 2 + GAP.text[0], b[1] + GAP.text[1]];
  return (
    <g opacity={on}>
      <path d={`M${a[0]} ${a[1]}V${b[1]}H${b[0]}V${a[1]}`} fill="none" stroke={c.white} strokeWidth={GAP.width} strokeLinecap="round" strokeLinejoin="round" data-see="ticks" />
      <text x={at[0]} y={at[1]} textAnchor="middle" fill={c.white} fontFamily={font.sans} fontSize={type.label.fontSize} fontWeight={type.label.fontWeight} data-see="label">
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
