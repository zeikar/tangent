import { Action, ElementTimeline, lerp, phase } from "../../storyboard/timeline";
import { Performance, idle, perform, Plant, scoreKit } from "./body";
import { SHAPES } from "./jointHand";
import { hill, make, smooth01, timeOf, Track } from "./motion";
import { clamp } from "./kit";
import { opensAt } from "./shot";
import { Lips } from "./softHead";

// The child who blows on their own hand, close up: they stand and breathe, and
// nothing of them moves but the mouth, the face and, before a breath, the chest.

type Face = { eye: number; brow: number; rise: number; joy: number; nod: number };
const FACE: Face = { eye: 1, brow: 0.3, rise: 0, joy: 0, nod: 0 };
const KEYS = Object.keys(FACE) as (keyof Face)[];
const told = (params: object, id: string): Partial<Face> => {
  const wrong = Object.keys(params).filter((k) => !Object.hasOwn(FACE, k));
  if (wrong.length) throw new Error(`BreathStage ${id}: a pose has no "${wrong.join('", "')}" (it has ${KEYS.join(", ")})`);
  return params;
};

export type Mouth = "shut" | "hoo" | "haa";
export const LIPS: Record<Mouth, Lips> = { shut: { hoo: 0, haa: 0 }, hoo: { hoo: 1, haa: 0 }, haa: { hoo: 0, haa: 1 } };
export const mouthOf = (name: unknown, id: string): Mouth => {
  if (typeof name !== "string" || !Object.hasOwn(LIPS, name)) throw new Error(`BreathStage ${id}: no mouth "${name}" (it has ${Object.keys(LIPS).join(", ")})`);
  return name as Mouth;
};
const MOUTH_TAKES = 4; // frames; done one before the breath is out

// The frame a breath stops on: `lead` frames before its word.
export const stopsAt = (a: Action) => a.from - (a.params.lead ?? 0);
export const lipsAt = (el: ElementTimeline, frame: number): Lips => {
  let now = LIPS[mouthOf(el.spec.props.mouth, el.spec.id)];
  for (const a of el.actions) {
    if (a.action !== "blow" && a.action !== "stop") continue;
    const from = a.action === "stop" ? stopsAt(a) : a.from - 1 - MOUTH_TAKES;
    if (frame < from) break;
    const to = LIPS[a.action === "stop" ? "shut" : mouthOf(a.params.mouth, el.spec.id)];
    const e = smooth01((frame - from) / MOUTH_TAKES);
    now = { hoo: lerp(now.hoo, to.hoo, e), haa: lerp(now.haa, to.haa, e) };
  }
  return now;
};

const solved = new WeakMap<ElementTimeline, Performance>();
// Times count from the frame the shot opens on.
export const breather = (el: ElementTimeline): Performance => {
  const known = solved.get(el);
  if (known) return known;
  const { id, props } = el.spec;
  const opens = opensAt(el, Infinity) ?? el.start;
  const frames = clamp(el.end - opens, 60, 900);
  const kit = scoreKit(frames);
  const { n, flat, sum } = kit;
  const start: Face = { ...FACE, ...told(props.pose ?? {}, id) };
  const poses = el.actions.filter((a) => a.action === "pose");
  const all = Array.from({ length: n }, (_, i) => {
    const s = { ...start };
    for (const a of poses) {
      const e = phase(a, timeOf(i) + opens);
      const to = told(a.params, id);
      for (const k of KEYS) s[k] = lerp(s[k], to[k] ?? s[k], e);
    }
    return s;
  });
  const face = (k: keyof Face): Track => make(n, (_, i) => all[i][k]);
  // In before each breath: the chest fills and the shoulders come up a little.
  const breaths = el.actions.filter((a) => a.action === "blow").map((a) => a.from - opens);
  const filled = make(n, (t) => breaths.reduce((s, b) => s + hill(t, b - 14, b - 3, b + 1, b + 26), 0));
  // One blink a hold, never on top of a change of the face.
  const blinks: number[] = [];
  for (let t = 42; t < frames; t += 92) if (!poses.some((a) => Math.abs(a.from - opens - t) < 14)) blinks.push(t);
  // a shot that `loops` ends on the phase the short's first frame has
  const alive = idle(n, flat(0.6), props.loops ? opens - (el.end - 1) : 0);
  const feet = (x: number): Plant[] => [{ t: -1e4, x, rise: 1e5, off: 2e5, lift: 0, heel: 0, roll: 0.6 }];
  const ease = kit.grip([[0, SHAPES.ease]]);
  const out = perform({
    frames,
    hipX: sum(flat(2), alive.hipX),
    hipY: sum(flat(231), alive.hipY, filled.map((v) => 1.5 * v)),
    feet: { n: feet(-38), f: feet(16) },
    stride: flat(0),
    beat: flat(0),
    lean: sum(flat(1), alive.lean, filled.map((v) => -1.5 * v)),
    nod: sum(face("nod"), alive.nod.map((v) => 0.6 * v), filled.map((v) => 1.2 * v)),
    arms: { n: { upper: flat(-7), bend: flat(20) }, f: { upper: flat(2), bend: flat(18) } },
    grips: { n: ease, f: ease },
    bow: filled.map((v) => 5 * v),
    shrug: filled.map((v) => 9 * v),
    twist: flat(0),
    turn: flat(0),
    rise: face("rise"),
    swing: { much: 0.5, once: true },
    face: {
      eye: kit.blinks(blinks, face("eye"), 2.2),
      press: flat(0),
      brow: face("brow"),
      o: flat(0),
      smile: flat(0),
      joy: face("joy"),
      look: flat(0),
    },
  });
  solved.set(el, out);
  return out;
};
