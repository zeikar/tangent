import {
  Action,
  ElementTimeline,
  lerp,
  phase,
} from "../../storyboard/timeline";
import {
  idle,
  perform,
  Performance,
  Plant,
  Score,
  scoreKit,
  Side,
} from "./body";
import { Hold, holdOf, Shape, SHAPES, wristFor } from "./jointHand";
import { hill, Key, make, smooth01, through, Track } from "./motion";
import { clamp, P } from "./kit";
import { KNOB, knobFace } from "./set";
import { opensAt } from "./shot";

// The child at the door, side on, reaching for the knob: the hook and every
// shot that comes back to its framing. What the storyboard's actions ask for is
// made into one performance for the whole shot.

// The child reaches with the far arm, which comes out past the chest: they stand
// far enough from the door for the whole hand and some of the forearm to show
// in front of the dark.
export const DOOR = 330; // the door's edge from the child's spot
export const GAP = 70; // fingertip to knob at the spark
const TIP_Y = -397;

// Where the reaching tip is `gap` px short of the knob's face, and the hand's
// angle there: further off the hand is lower and the arm more bent.
export const reachAt = (
  hold: Hold,
  face: P,
  gap: number,
): { tip: P; deg: number } =>
  hold === "key"
    ? { tip: [face[0] - gap, -396 + 0.46 * gap], deg: -12 }
    : { tip: [face[0] - gap, TIP_Y + 0.35 * Math.max(0, gap - GAP)], deg: -8 };

export type Start = {
  eye: number;
  brow: number;
  mouth: number;
  rise: number;
  joy: number;
  nod: number;
  turn: number;
};
const START: Start = {
  eye: 0.95,
  brow: 0.55,
  mouth: 0.72,
  rise: 0.3,
  joy: 0,
  nod: -1,
  turn: 0,
};
const FACE = Object.keys(START) as (keyof Start)[];
// What a storyboard says of the face, on the shot itself or in a `pose`.
const faceOf = (told: object = {}, id: string): Partial<Start> => {
  const wrong = Object.keys(told).filter((k) => !Object.hasOwn(START, k));
  if (wrong.length)
    throw new Error(
      `Stage ${id}: a pose has no "${wrong.join('", "')}" (it has ${FACE.join(", ")})`,
    );
  return told;
};

// Startled, fingers bent a little as they spread; half as much; hanging loose;
// and closed on nothing.
const SPREAD: Shape = { index: 0.3, curl: 0.38, thumb: 0.1, open: 1 };
const HALF: Shape = { index: 0.42, curl: 0.52, thumb: 0.2, open: 0.6 };
const LOOSE: Shape = { index: 0.5, curl: 0.6, thumb: 0.4, open: 0.45 };
const TIGHT: Shape = { index: 0.86, curl: 0.92, thumb: 0.8, open: 0 };

// What the child does at the door, each told by its storyboard (`acting`): keys
// in frames from its cue, against standing at ease. `hand` is the reaching wrist
// against where the reach has it, `free` where the shot itself carries it;
// `feet` are [frame it lands, heel] with the lift-off before it.
type Tracks = Record<
  | "hipX"
  | "hipY"
  | "lean"
  | "bow"
  | "nod"
  | "shrug"
  | "upperN"
  | "bendN"
  | "handX"
  | "handY"
  | "handDeg"
  | "press",
  Key[]
>;
type Step = { t: number; x: number; off: number; lift: number };
type Acting = {
  from: "flinch" | "pose" | "reach"; // the cue its keys count from
  free?: boolean;
  startled?: number; // how much of it shows in the face, 0..1
  swing: number; // of hair, collar and hem (Score.swing.much)
  feet: Record<Side, [stands: number, ...Step[]]>;
  tracks: Tracks;
  grips: Record<Side, (readonly [number, Shape | "hold"])[]>;
  blinks: number[];
  shake?: [number, number]; // the sting shaken out of the hand
  drop?: [number, number]; // the arm comes down
  tense: Key[]; // how much the body holds still
};
// Two of them are the film's peaks, zap and brace. The others stay quiet: what
// moves in their shots is what is being explained.
// prettier-ignore
const ACTING = {
  // Leaning in from the back foot they stiffen: shoulders up, the free hand
  // closing. Then it lets go: hips on, chest and head back, both hands flung
  // open, held for a moment, and they stand. The hand is shaken twice and drops.
  zap: {
    from: "flinch",
    startled: 1,
    swing: 1,
    feet: { n: [-126, { off: 7, t: 18, x: -56, lift: 18 }], f: [4] },
    tracks: {
      hipX: [[-34, -50], [-10, -56], [-2, -62], [0, -61], [3, -28], [6, -6], [11, -4], [20, -1], [30, 0]],
      hipY: [[-34, -26], [-10, -28], [-2, -40], [0, -39], [3, -16], [6, -38], [11, -39], [20, -4], [30, 0]],
      lean: [[-34, 19], [-12, 21], [-2, 27], [0, 26], [3, 0], [6, -26], [11, -27], [20, -4], [30, -3], [50, 0]],
      bow: [[-34, -4], [0, -8], [6, 24], [11, 23], [20, 3], [30, 0]],
      nod: [[-34, 2], [-12, 0], [-2, -5], [0, -4], [3, -9], [7, 13], [11, 14], [20, 6], [36, 0]],
      shrug: [[-34, 0], [-14, 10], [-2, 24], [0, 24], [3, 14], [6, 22], [11, 20], [21, 5], [36, 0]],
      upperN: [[-34, -44], [-12, -50], [-2, -58], [0, -56], [3, -66], [6, -94], [11, -95], [21, -8], [32, 0]],
      bendN: [[-34, 12], [-2, 34], [0, 32], [4, 10], [7, 12], [11, 16], [22, 10], [34, 0]],
      handX: [[-2, 0], [0, 0], [3, -28], [6, -62], [11, -64], [20, -32], [30, -30]],
      handY: [[-2, 0], [0, 0], [3, 10], [6, -12], [11, -20], [20, -34], [30, -36]],
      handDeg: [[-2, 0], [0, 0], [3, -20], [6, -56], [11, -56], [20, -30], [30, -28]],
      press: [[0, 0]],
    },
    grips: {
      n: [[-30, SHAPES.ease], [-6, TIGHT], [0, TIGHT], [4, SPREAD], [11, SPREAD], [24, SHAPES.ease]],
      f: [[0, "hold"], [3, SPREAD], [22, SPREAD], [34, LOOSE], [40, LOOSE], [56, SHAPES.ease]],
    },
    blinks: [1, 92],
    shake: [22, 40],
    drop: [40, 57],
    tense: [[-34, 0.5], [0, 1], [24, 1], [54, 0]],
  },
  // Once bitten: hips and head stay back while the arm goes on, and then
  // nothing of them moves while the charges travel. Half of zap: the elbow
  // pulls the hand off, the head goes with it, the feet stay.
  again: {
    from: "flinch",
    startled: 0.55,
    swing: 0.5,
    feet: { n: [-40], f: [40] },
    tracks: {
      hipX: [[-111, 22], [-77, 28], [0, 28], [7, 18], [18, 20]],
      hipY: [[-111, -18], [-77, -22], [0, -22], [7, -16], [18, -18]],
      lean: [[-111, -9], [-77, -12], [0, -12], [6, -21], [16, -14]],
      bow: [[-111, 3], [-77, 5], [0, 5], [6, 11], [16, 6]],
      nod: [[-111, 1], [0, 1], [2, -2], [7, 9], [16, 2]],
      shrug: [[-111, 5], [-77, 9], [0, 9], [6, 16], [18, 6]],
      upperN: [[-111, -26], [0, -28], [7, -42], [18, -24]],
      bendN: [[-111, 34], [0, 36], [7, 28], [18, 30]],
      handX: [[0, 0], [3, -18], [7, -38], [15, -32]],
      handY: [[0, 0], [3, 3], [7, 2], [15, -8]],
      handDeg: [[0, 0], [3, -10], [7, -28], [15, -20]],
      press: [[-111, 0.8], [0, 0.8], [2, 0]],
    },
    grips: {
      n: [[0, TIGHT], [6, HALF], [20, SHAPES.ease]],
      f: [[0, "hold"], [4, HALF]],
    },
    blinks: [-68, 32],
    tense: [[-111, 0.4], [-60, 1], [20, 1], [40, 0.4]],
  },
  // Upright, the key brought up in front of them.
  idea: {
    from: "pose",
    free: true,
    swing: 0.5,
    feet: { n: [-38], f: [16] },
    tracks: {
      hipX: [[0, 0]],
      hipY: [[0, -4]],
      lean: [[0, 3], [2, 3], [18, 0], [31, 0]],
      bow: [[0, 0]],
      nod: [[0, 0]],
      shrug: [[0, 0]],
      upperN: [[0, -2]],
      bendN: [[0, 6]],
      handX: [[0, 112], [2, 112], [18, 128], [31, 128]],
      handY: [[0, 276], [2, 276], [18, 344], [31, 344]],
      handDeg: [[0, -2], [2, -2], [18, -18], [31, -18]],
      press: [[0, 0]],
    },
    grips: { n: [[0, SHAPES.ease]], f: [[0, "hold"]] },
    blinks: [21],
    tense: [[0, 0.4]],
  },
  // The key at arm's length, all the rest as far off as it goes, lips pressed,
  // an eye on it. It touches. Nothing. Everything lets go toward the door, once.
  brace: {
    from: "reach",
    swing: 1,
    feet: { n: [46], f: [-66] },
    tracks: {
      hipX: [[0, 60], [13, 61], [18, 72], [23, 84], [30, 79], [46, 80]],
      hipY: [[0, -37], [13, -38], [19, -10], [24, -5], [31, -9], [46, -9]],
      lean: [[0, -26], [13, -27], [18, -8], [23, 11], [30, 7], [46, 8]],
      bow: [[0, 6], [13, 6], [20, -1], [28, 0]],
      nod: [[0, 4], [13, 4], [18, 6], [24, 16], [31, 13], [46, 13]],
      shrug: [[0, 12], [13, 12], [20, -3], [28, 0]],
      upperN: [[0, -28], [13, -29], [19, -46], [25, -18], [33, -26]],
      bendN: [[0, 18], [13, 20], [21, 14], [33, 8]],
      handX: [[0, 0]],
      handY: [[0, 0]],
      handDeg: [[0, 0]],
      press: [[0, 1], [13, 1], [16, 0]],
    },
    grips: { n: [[0, TIGHT], [13, TIGHT], [24, SHAPES.ease]], f: [[0, "hold"]] },
    blinks: [],
    tense: [[0, 0.9], [13, 0.9], [25, 0.4]],
  },
} satisfies Record<string, Acting>;
type Name = keyof typeof ACTING;
const actingOf = (name: string | undefined, id: string): Acting => {
  if (name === undefined || !Object.hasOwn(ACTING, name))
    throw new Error(
      `Stage ${id}: acting "${name}" is none the child knows (${Object.keys(ACTING).join(", ")})`,
    );
  return ACTING[name as Name];
};
const SHAKES = 2;
// The light of it on whatever faces the door.
const flashAt = through([
  [-1, 0],
  [0, 1],
  [2, 1],
  [4, 0],
]);

export type AtDoor = {
  body: Performance;
  hold: Hold;
  flash: (t: number) => number;
  build: (t: number) => number; // 0..1 how near the zap is
};
const solved = new WeakMap<ElementTimeline, AtDoor>();

// Where the knob is, and its side the hand comes to.
export const DOOR_KNOB: P = [DOOR + KNOB.dx, KNOB.y];
export const DOOR_FACE = knobFace(DOOR_KNOB, KNOB.r);

// Times count from the frame the shot opens on. Kept by the element alone, so
// it may depend on nothing else.
export const atDoor = (el: ElementTimeline): AtDoor => {
  const known = solved.get(el);
  if (known) return known;
  const opens = opensAt(el, Infinity) ?? el.start;
  const p = el.spec.props;
  const hold = holdOf(p.hold ?? "point");
  const { id } = el.spec;
  const start: Start = { ...START, ...faceOf(p.pose, id) };
  const acts = el.actions;
  const flinch: Action | undefined = acts.find((a) => a.action === "flinch");
  const zapAt = flinch ? flinch.from - opens : Infinity;
  const acting = actingOf(p.acting, id);
  // a cue that never comes leaves them as they stand at first
  const cue = acts.find((a) => a.action === acting.from);
  const from0 = cue ? cue.from - opens : 1e4;
  const until = Math.min(el.end, 1e5) - opens;
  const frames = Number.isFinite(until) ? clamp(until, 60, 600) : 300;
  const kit = scoreKit(frames);
  const { n, flat, sum, blinks } = kit;

  // The face and the head as the actions want them, one after the other.
  const shock = acting.startled ?? 1;
  const posed = new Map(
    acts
      .filter((a) => a.action === "pose")
      .map((a) => {
        const told = { ...a.params };
        delete told.ease;
        return [a, faceOf(told, id)];
      }),
  );
  const wanted = (t: number): Start => {
    const s = { ...start };
    for (const a of acts) {
      if (t + opens < a.from) continue;
      if (a.action === "flinch") {
        const u = t - zapAt;
        const [hit, calm] = [shock * smooth01(u / 4), smooth01((u - 38) / 32)];
        s.mouth = lerp(lerp(s.mouth, 1, hit), 0.3 * shock, calm);
        s.eye = lerp(lerp(s.eye, 1.5, hit), 1.1, calm);
        s.brow = lerp(lerp(s.brow, 1, hit), 0.4, calm);
        s.rise = lerp(s.rise + 0.35 * hit, 0.3, calm);
      }
      if (a.action === "pose") {
        const e = phase(a, t + opens);
        const to = posed.get(a)!;
        for (const k of FACE) s[k] = lerp(s[k], to[k] ?? s[k], e);
      }
    }
    return s;
  };
  const all = Array.from({ length: n }, (_, i) => wanted(i / 4 - 60));
  const face1 = (k: keyof Start): Track => make(n, (_, i) => all[i][k]);

  const reach = (t: number) => {
    let gap = (p.gap as number | undefined) ?? GAP;
    for (const a of acts)
      if (a.action === "reach")
        gap = lerp(gap, a.params.gap, phase(a, Math.max(t + opens, a.from)));
    const at = reachAt(hold, DOOR_FACE, gap);
    const [x, y] = wristFor(hold, at.tip, at.deg);
    return { x, y, deg: at.deg };
  };
  const from = Array.from({ length: n }, (_, i) =>
    acting.free ? { x: 0, y: 0, deg: 0 } : reach(i / 4 - 60),
  );
  const z = (k: keyof Tracks): Track => {
    const f = through(acting.tracks[k]);
    return make(n, (t) => f(t - from0));
  };
  const shake = (t: number) => {
    if (!acting.shake) return 0;
    const [a, b] = acting.shake;
    const v = t - from0;
    return (
      Math.sin(((v - a) / (b - a)) * SHAKES * 2 * Math.PI) *
      hill(v, a, a + 4, b - 5, b)
    );
  };
  const down = make(n, (t) =>
    acting.drop
      ? smooth01(
          (t - from0 - acting.drop[0]) / (acting.drop[1] - acting.drop[0]),
        )
      : 0,
  );
  const tense = through(acting.tense);
  const alive = idle(
    n,
    make(n, (t) => 1 - tense(t - from0)),
  );
  const feet = (side: Side): Plant[] => {
    const [stands, ...steps] = acting.feet[side];
    const rest = { rise: 1e5, off: 2e5, heel: 0, roll: 0.6 };
    const all: Plant[] = [{ t: -1e4, x: stands, lift: 0, ...rest }];
    if (Number.isFinite(zapAt))
      for (const q of steps) {
        const last = all[all.length - 1];
        last.off = from0 + q.off;
        last.rise = from0 + q.off - 4;
        all.push({ t: from0 + q.t, x: q.x, lift: q.lift, ...rest, heel: 0.2 });
      }
    return all;
  };
  // Startled or not, a hand round a key keeps its hold of it.
  const grip = (side: Side) =>
    kit.grip(
      acting.grips[side].map(([t, v]) => [
        from0 + t,
        v === "hold" || (side === "f" && hold === "key") ? SHAPES[hold] : v,
      ]),
    );
  const [turn, nod] = [face1("turn"), face1("nod")];
  const s: Score = {
    frames,
    hipX: sum(
      flat(2),
      z("hipX"),
      alive.hipX,
      turn.map((v) => -4 * v),
    ),
    hipY: sum(flat(235), z("hipY"), alive.hipY),
    feet: { n: feet("n"), f: feet("f") },
    stride: flat(0),
    beat: flat(0),
    lean: sum(
      flat(1),
      z("lean"),
      alive.lean,
      turn.map((v) => 6 * v),
    ),
    nod: sum(nod, z("nod"), alive.nod),
    arms: {
      n: {
        upper: sum(
          flat(-5),
          z("upperN"),
          turn.map((v) => -6 * v),
        ),
        bend: sum(flat(14), z("bendN")),
      },
      f: { upper: flat(2), bend: flat(18) },
    },
    hand: {
      x: make(n, (t, i) => from[i].x + 7 * shake(t + 1.5)),
      y: make(n, (t, i) => from[i].y + 15 * shake(t)),
      deg: make(n, (t, i) => from[i].deg + 30 * shake(t - 1.8)),
      hold: down.map((v) => 1 - v),
    },
    grips: { n: grip("n"), f: grip("f") },
    bow: z("bow"),
    shrug: z("shrug"),
    twist: turn.map((v) => 24 * v),
    turn,
    rise: face1("rise"),
    swing: { much: acting.swing, once: true },
    face: {
      eye: blinks(
        acting.blinks.map((b) => from0 + b),
        face1("eye").map(
          (v, i) => v * clamp((Math.abs(turn[i] - 0.5) - 0.05) / 0.12),
        ),
        2.2,
      ), // shut as the head comes round
      press: z("press"),
      brow: face1("brow"),
      o: face1("mouth"),
      smile: flat(0.2),
      joy: face1("joy"),
      look: flat(0),
    },
  };
  const { hand } = s;
  if (hand) {
    hand.x = sum(hand.x, z("handX"));
    hand.y = sum(hand.y, z("handY"));
    hand.deg = sum(hand.deg, z("handDeg"));
  }
  const out: AtDoor = {
    body: perform(s),
    hold,
    flash: (t) => (flinch ? flashAt(t - zapAt) : 0),
    build: (t) => (flinch ? clamp(t / Math.max(zapAt, 1)) : 0),
  };
  solved.set(el, out);
  return out;
};
