import React from "react";
import { Action, bump, ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Performance, Pose, poseAt, Side, world } from "./body";
import { BODY_CHARGE_R, bodySlot, Child, ChildShadow, headPoint, HOOK_CHARGE_R, hookSlot, Look, soleOf } from "./child";
import { tipAt } from "./jointHand";
import { atDoor, DOOR, DOOR_FACE as face, DOOR_KNOB as knob } from "./hook";
import { add, along, blob, clamp, ellipse, mixP, P, poly, pop, ramp, ss, useSafeId } from "./kit";
import { Cam, Dusk, duskOff, Light, LightCut, lightOf, mixCam, mixLight, View } from "./light";
import { soft } from "./motion";
import { Door, Glow, Knob, KNOB, knobRest, Spark, SparkSpec, Wall } from "./set";
import { Charge, inTurn, opensAt, play, pushed } from "./shot";
import { Sign } from "./signs";
import { lifts, meanAt, STRIDE, theWalk, WALK_N } from "./walk";

// The room with the door and the child in it. `start` names the moment the
// shot opens on: "hook", side on at the door with the hand out, or "walk",
// `frame` frames into the walk to the door. Spec: storyboard.json →
// components → Stage.

const { color: c } = poster;

export type StageView = {
  cam: Cam;
  doorX: number;
  light: Light;
  dusk: number;
  quiet: number;
  pose: Pose;
  look: Look;
  inLight: boolean; // the child stands in the light, so any part outside it is shaded; else they are lit everywhere
  spark?: SparkSpec;
  build: number; // 0..1 how near the zap is: the spark swells with it
  plus: Charge[];
  minus: Charge[];
  prints: { at: P; s: number; left: boolean }[];
};

export const stageAt = (el: ElementTimeline, frame: number): StageView | null => {
  const opens = opensAt(el, frame);
  if (opens === null) return null;
  const p = el.spec.props;
  const common = {
    cam: p.cam as Cam,
    light: lightOf(p.light),
    dusk: (p.dusk as number | undefined) ?? VIDEO.height + 100,
    quiet: p.quiet ? 1 : 0,
    inLight: p.inLight as boolean,
  };
  if (p.start === "walk") return walkView(el, frame, common);
  if (p.start === "hook") return hookView(el, frame, opens, common);
  throw new Error(`Stage ${el.spec.id}: unknown start ${p.start}`);
};
// What either start can be told to do. `pulse` is worked out apart (pulses).
type Room = Pick<StageView, "cam" | "light" | "dusk" | "quiet" | "prints">;
const roomActions = (v: Room, el: ElementTimeline, frame: number): Record<string, (a: Action) => void> => ({
  camera: (a) => void (v.cam = mixCam(v.cam, a.params as Cam, phase(a, frame))),
  push: (a) => void (v.cam = pushed(v.cam, a, el, frame)),
  setLight: (a) => {
    const e = phase(a, frame);
    v.light = mixLight(v.light, lightOf(a.params.light), e);
    if (a.params.dusk === "off") v.dusk = duskOff(v.dusk, e);
    // The solid step stays under the caption until the floor has come up past it.
    if (a.params.quiet === false) v.quiet *= 1 - ss(ramp(e, 0.86, 1));
  },
  prints: (a) => {
    (a.params.at as number[]).forEach((x, i, all) => {
      const at = a.from + ((a.to - a.from) * (i + 1)) / (all.length + 1);
      v.prints.push({ left: i % 2 === 1, at: [x, i % 2 ? -8 : 12], s: pop((frame - at) / VIDEO.fps) });
    });
  },
  pulse: () => {},
});
// A place on the child's body for a charge, which has mass: it swings out a
// little where the body changes its speed.
const carried = (body: Performance, t: number, slot: (pose: Pose) => P): P => {
  const [now, before, first] = [0, 3, 6].map((d) => slot(poseAt(body, t - d)));
  const out = (k: 0 | 1) => soft(-1.1 * (now[k] - 2 * before[k] + first[k]), 7);
  return add(now, [out(0), out(1)]);
};
type Common = Pick<StageView, "cam" | "light" | "dusk" | "quiet" | "inLight">;

// ---------------------------------------------------------------- the walk

const walkView = (el: ElementTimeline, frame: number, common: Common): StageView => {
  const from = el.spec.props.frame as number;
  const a = el.actions.find((q) => q.action === "walk");
  const i = from + (a ? Math.max(0, frame - a.from) : 0);
  const room: Room = { ...common, prints: [] };
  if (a) {
    // The camera goes along at the child's average speed over a step: locked to
    // their hips it would make the room jerk with every stride. Only their
    // place in the frame eases over the walk from one side to the other, and
    // how close it is over the first `out` frames.
    const { from: c0, to: c1, out = WALK_N } = a.params.cam as { from: Cam; to: Cam; out?: number };
    const near = mixCam(c0, c1, ss(clamp(i / out)));
    const aside = (cam: Cam, t: number) => (meanAt(t) - cam.x) * cam.zoom;
    room.cam = { ...near, x: meanAt(i) - lerp(aside(c0, 0), aside(c1, WALK_N), ss(clamp(i / WALK_N))) / near.zoom };
  }
  play(el, frame, { ...roomActions(room, el, frame), walk: () => {} });
  const pose = poseAt(theWalk().body, i);

  const swell = pulses(el, frame);
  const all = lifts(i);
  // Pairs made before the shot opened have long landed.
  const age = (l: (typeof all)[number]) => (l.t <= from ? 9 : (i - l.t) / VIDEO.fps);
  return {
    ...common,
    ...room,
    doorX: DOOR + ((el.spec.props.ahead as number | undefined) ?? 0) * STRIDE, // `ahead`: steps still to go when they stop
    pose,
    look: {},
    build: 0,
    // Both signs of a pair start at the lift: + where the foot stood, - from
    // the sole up through the body. The camera travels, so an old + leaves.
    plus: all.map((l) => ({ at: l.at, s: pop(age(l)), r: BODY_CHARGE_R, passing: true })),
    minus: all.map((l, n) => ({ at: climb(pose, l.side, carried(theWalk().body, i, (q) => bodySlot(q, n)), n, ss(ramp(age(l), 0.02, 0.25))), s: pop(age(l)) * swell(n), r: BODY_CHARGE_R })),
  };
};
// A new - on its way up from the sole: through the body and into the hair by
// the nape, never across the face. bodySlot's order keeps each one's way clear
// of those already there.
const climb = (pose: Pose, side: Side, to: P, n: number, t: number): P => {
  const from = soleOf(pose, side);
  const hips = world(pose.hip);
  const via: [P, P] =
    n < 2 ? [hips, headPoint(pose, [-70, -40])] : n === 2 ? [hips, mixP(hips, to, 0.5)] : [mixP(from, to, 0.3), mixP(from, to, 0.6)];
  const [a, b, d] = [mixP(from, via[0], t), mixP(via[0], via[1], t), mixP(via[1], to, t)];
  return mixP(mixP(a, b, t), mixP(b, d, t), t);
};

// ---------------------------------------------------------------- at the door

// The four - jammed into the finger, from its tip: overlapping, small and right
// behind it, so that the tip and the gap in front of it stay clear.
const JAM: P[] = [[-41, 5], [-33, -3], [-25, 5], [-18, -2]];
const JAM_R = 10;

const hookView = (el: ElementTimeline, frame: number, opens: number, common: Common): StageView => {
  const p = el.spec.props;
  const room: Room = { ...common, prints: [] };
  const act = atDoor(el);
  const t = frame - opens;
  const pose = poseAt(act.body, t);
  const look: Look = { key: act.hold !== "key" ? undefined : p.acting === "idea" ? "shown" : "held", flash: act.flash(t) };
  const tip = tipAt(act.hold, pose.wrist.f, pose.grip.f);

  const spark: SparkSpec = { a: tip, b: face, seed: 3, power: 0 };
  let sparkFrom: number | null = p.spark?.on ? opens : null;
  const slot = (i: number) => carried(act.body, t, (q) => hookSlot(q, i));
  const minus: Charge[] = p.minus ? [0, 1, 2, 3].map((i) => ({ at: slot(i), s: 1, r: HOOK_CHARGE_R })) : [];

  play(el, frame, {
    ...roomActions(room, el, frame),
    pose: () => {},
    reach: () => {},
    spark: (a) => {
      sparkFrom = a.from;
    },
    gather: (a) => {
      minus.forEach((m, i) => {
        // The one nearest the hand goes first, each in about two thirds of the time.
        const e = ss(inTurn(a, frame, 3 - i, 4, (a.to - a.from) * 0.62));
        const [sh, elbow, wrist] = [world(pose.shoulder.f), world(pose.elbow.f), world(pose.wrist.f)];
        const nape = headPoint(pose, [-50, -30]);
        const way = i < 2 ? [slot(i), nape, sh, elbow, wrist] : [slot(i), sh, elbow, wrist];
        const shiver = e < 1 ? 0 : 1.2;
        const jam = add(tip, add(JAM[i], [shiver * Math.sin(frame * 0.9 + i * 2), shiver * Math.cos(frame * 1.1 + i)]));
        m.at = along([...way, jam], e);
        m.r = lerp(HOOK_CHARGE_R, JAM_R, e);
      });
    },
    discharge: (a) => {
      minus.forEach((m, i) => {
        // Out through the one spot, those still waiting closing up behind; a
        // rest on the brass, then along its plate into the door.
        m.at = mixP(m.at, tip, 0.6 * ss(ramp(frame, a.from, a.from + 6)));
        const e = ss(inTurn(a, frame, 3 - i, 4, 9));
        const rest = knobRest(knob, KNOB.r, i);
        m.at = along([m.at, tip, face, rest], e, false);
        m.r = lerp(m.r, 13, e);
        const sink = ss(ramp(frame, a.to + 9 + 2 * i, a.to + 24 + 2 * i));
        m.at = mixP(m.at, add(knob, [KNOB.r * 1.5, (i > 1 ? 1 : -1) * KNOB.r * 0.3]), sink);
        m.s = 1 - ramp(sink, 0.45, 1);
        m.passing = true;
      });
    },
    flinch: (a) => {
      // Out before the hand is away: the bolt never stretches after it.
      if (sparkFrom !== null) spark.power = 1 - ramp(frame, a.from, a.from + 2);
    },
  });

  if (sparkFrom !== null) {
    const every = (p.spark?.every as number | undefined) ?? poster.sparkEvery;
    const flinch = el.actions.find((a) => a.action === "flinch" && frame >= a.from);
    // It keeps its last shape while it dies.
    const age = (flinch ? Math.min(frame, flinch.from) : frame) - sparkFrom;
    spark.seed = 3 + Math.floor(age / every);
    const on = p.spark?.on ? 1 : clamp((frame - sparkFrom + 1) / 3);
    spark.power = flinch ? spark.power : on;
    spark.a = tip;
    spark.sway = age;
  }
  const swell = pulses(el, frame);
  minus.forEach((m, i) => (m.s *= swell(i)));
  return { ...common, ...room, doorX: DOOR, pose, look, spark, build: act.build(t), plus: [], minus };
};

// pulse {part: minus}: the signs swell one after another.
const pulses = (el: ElementTimeline, frame: number) => {
  const all: Action[] = el.actions.filter((a) => a.action === "pulse");
  return (i: number) =>
    all.reduce((s, a) => {
      const d = (a.to - a.from) * 0.55;
      const from = a.from + ((a.to - a.from - d) * i) / 3;
      return s * (1 + 0.24 * bump({ ...a, from, to: from + d }, frame));
    }, 1);
};

// ---------------------------------------------------------------- drawing

// The heel and ball of a right shoe, apart, the ball wider on the big toe's side
// (-y, away from us, walking right). A left one is its mirror.
const PRINT =
  ellipse(-44, 0, 21, 21) +
  blob([[-6, -16], [14, -29], [46, -36], [76, -30], [86, -8], [74, 14], [46, 25], [14, 20], [-6, 12], [-11, 0]]);
const Print: React.FC<{ at: P; s: number; left: boolean }> = ({ at, s, left }) =>
  s <= 0 ? null : <path transform={`translate(${at[0]} ${at[1]}) scale(${s} ${s * 0.68 * (left ? -1 : 1)})`} d={PRINT} fill={c.white} opacity={0.8} data-see="print" />;

export const Stage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = stageAt(el, scene.frame);
  return v ? <StagePicture {...v} /> : null;
};

const StagePicture: React.FC<StageView> = ({ cam, doorX, light, dusk, quiet, pose, look, inLight, spark, build, plus, minus, prints }) => {
  const id = useSafeId();
  const knob: P = [doorX + KNOB.dx, KNOB.y];
  const knobAt = (shade?: number) => (
    <Knob at={knob} r={KNOB.r} rim={poster.rim * 0.8} line={poster.line * 0.8} spark={spark?.power ?? 0} shade={shade} see={!inLight} />
  );
  const glow = spark ? <Glow at={mixP(spark.a, spark.b, 0.55)} r={(92 + 34 * build + 5 * Math.sin((spark.sway ?? 0) * 0.42)) * (0.6 + 0.4 * spark.power)} power={spark.power} /> : null;
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={cam}>
        <LightCut
          light={light}
          dark={
            <>
              <Wall lit={false} />
              <Door x={doorX} shade={poster.shade} />
              {glow}
              {inLight ? knobAt(poster.shade) : null}
              {inLight ? <Child pose={pose} look={look} shade={poster.shade} /> : null}
            </>
          }
        >
          <Wall lit />
          {prints.map((q, i) => (
            <Print key={i} {...q} />
          ))}
          <ChildShadow pose={pose} />
          <Door x={doorX} />
          {glow}
          {inLight ? knobAt() : null}
          {inLight ? <Child pose={pose} look={look} /> : null}
        </LightCut>
        {/* the zap's light on the door, close round the knob */}
        {look.flash ? (
          <>
            <clipPath id={id}>
              <rect x={doorX} y={-1600} width={600} height={1600} />
            </clipPath>
            <ellipse clipPath={`url(#${id})`} cx={knob[0]} cy={KNOB.y} rx={KNOB.r * (1 + 0.22 * look.flash)} ry={KNOB.r * (1 + 0.28 * look.flash)} fill={c.redLit} />
          </>
        ) : null}
        {/* At the door it reaches out past the light's edge, which would cut it */}
        {inLight ? null : knobAt()}
        {plus.map((q, i) => (
          <Sign key={i} at={q.at} r={q.r} s={q.s} sign="+" flat={0.86} passing={q.passing ? i : undefined} />
        ))}
        {inLight ? null : <Child pose={pose} look={look} dim={dusk < VIDEO.height - 400} light={poly(light)} />}
        {minus.map((q, i) => (
          <Sign key={i} at={q.at} r={q.r} s={q.s} sign="-" passing={q.passing ? i : undefined} />
        ))}
        {spark ? <Spark {...spark} w={5.5 + 2 * build} /> : null}
      </View>
      <Dusk y={dusk} quiet={quiet} />
    </svg>
  );
};
