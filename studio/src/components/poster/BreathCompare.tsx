import React from "react";
import { ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { AirView, CM, Jet, LONGEST, solveAir } from "./air";
import { Pose, poseAt } from "./body";
import { breather, LIPS } from "./breath";
import { Blower, Breath, CaptionNight, rimAt } from "./BreathStage";
import { clamp, P, poly, ramp, ss } from "./kit";
import { Cam, Light, lightOf, View } from "./light";
import { opensAt, play } from "./shot";

// The same child twice, pursed lips above and an open mouth below, close up and
// without a hand: what comes out is the same air. Spec: storyboard.json →
// components → BreathCompare.

const { color: c } = poster;
const ROWS: Jet[] = ["hoo", "haa"];
const REACH = [3 * CM, 4.6 * CM]; // where the breath starts to thin out, and where it is gone

type Row = { cam: Cam; jet: Jet; air: AirView };
type CompareView = { rows: Row[]; light: Light; pose: Pose; color: number };

const solved = new WeakMap<ElementTimeline, Record<Jet, AirView[]>>();
const airsOf = (el: ElementTimeline, opens: number) => {
  let airs = solved.get(el);
  if (!airs) {
    const of = (mouth: Jet) => {
      const actions = el.actions.filter((a) => a.action === "blow").map((a) => ({ ...a, params: { mouth } }));
      const spec = { ...el.spec, props: { mouth, room: false, hand: REACH[1] / CM } };
      return solveAir({ ...el, spec, actions }, opens, Math.min(el.end - opens, LONGEST), { hand: () => 1e3, drawn: () => 0, wind: () => 0 });
    };
    airs = { hoo: of("hoo"), haa: of("haa") };
    solved.set(el, airs);
  }
  return airs;
};

export const breathsAt = (el: ElementTimeline, frame: number): CompareView | null => {
  const opens = opensAt(el, frame);
  if (opens === null) return null;
  const p = el.spec.props;
  let [zoom, color] = [p.zoom as number, p.color as number];
  const none = () => {};
  play(el, frame, {
    camera: (a) => void (zoom = lerp(zoom, a.params.zoom, phase(a, frame))),
    setColor: (a) => void (color = lerp(color, a.params.to, phase(a, frame))),
    blow: none, pose: none,
  });
  const airs = airsOf(el, opens);
  return {
    light: lightOf(p.light), color,
    pose: poseAt(breather(el), frame - opens),
    rows: ROWS.map((jet, i): Row => {
      const [x, y] = (p.lips as P[])[i];
      const all = airs[jet];
      const { air } = all[clamp(frame - opens, 0, all.length - 1)];
      return {
        jet,
        cam: { x: (VIDEO.width / 2 - x) / zoom, y: (800 - y) / zoom, zoom }, // see light.tsx's View
        air: { room: [], air: air.map((g) => ({ ...g, s: g.s * (1 - ss(ramp(g.at[0], REACH[0], REACH[1]))) })) },
      };
    }),
  };
};

// A slanted bar of night parts the two, as in TouchCompare.
const BAR = { left: 694, right: 650, half: 14 };
const HALVES: P[][] = [
  [[0, 0], [VIDEO.width, 0], [VIDEO.width, BAR.right - BAR.half], [0, BAR.left - BAR.half]],
  [[0, BAR.left + BAR.half], [VIDEO.width, BAR.right + BAR.half], [VIDEO.width, 1254], [0, 1227]], // down to just over the captions' night, or a chip of the sweater shows under the collar
];

export const BreathCompare: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = breathsAt(el, scene.frame);
  if (!v) return null;
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      {v.rows.map(({ cam, jet, air }, i) => (
        <React.Fragment key={jet}>
          <clipPath id={`${el.spec.id}-${jet}`}>
            <path d={poly(HALVES[i])} />
          </clipPath>
          {/* keyed by the frame: see LightCut */}
          <g key={scene.frame} clipPath={`url(#${el.spec.id}-${jet})`}>
            {/* one layer, cut once, or each edge would show along the bar */}
            <g opacity={0.999}>
              <View cam={cam}>
                <path d={poly(v.light)} fill={c.light} />
                <Breath color={v.color} air={air} plain={air} lips={LIPS[jet]} />
                <Blower pose={v.pose} lips={LIPS[jet]} rim={rimAt(cam)} />
              </View>
            </g>
          </g>
        </React.Fragment>
      ))}
      <CaptionNight />
    </svg>
  );
};
