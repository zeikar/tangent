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
import { Key, make, mapT, smooth01, through, timeOf, Track } from "./motion";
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
// Startled, fingers bent a little as they spread; hanging loose; not sure they
// want to; and round a key not yet gripped.
const SPREAD: Shape = { index: 0.3, curl: 0.38, thumb: 0.1, open: 1 };
const LOOSE: Shape = { index: 0.5, curl: 0.6, thumb: 0.4, open: 0.45 };
const SHY: Shape = { index: 0.42, curl: 0.62, thumb: 0.3, open: 0.5 };
const TIGHT: Shape = { index: 0.86, curl: 0.92, thumb: 0.8, open: 0 };
const START: Start = {
  eye: 0.95,
  brow: 0.55,
  mouth: 0.72,
  rise: 0.3,
  joy: 0,
  nod: -1,
  turn: 0,
};

// What the child does at the door, each told by its storyboard (`acting`): keys
// in frames from its cue (the zap, for two of them), against
// standing at ease. `hand` is the reaching wrist against where the reach has
// it, `free` where the shot itself carries it; `feet` are [frame it lands, heel]
// with the lift-off before it.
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
  | "squeeze"
  | "gasp",
  Key[]
>;
type Step = { t: number; x: number; off: number; lift: number };
type Acting = {
  from: "flinch" | "pose" | "reach"; // the cue its keys count from
  free?: boolean;
  feet: Record<Side, [stands: number, ...Step[]]>;
  tracks: Tracks;
  grips: Record<Side, (readonly [number, Shape | "hold"])[]>;
  glad?: [number, number]; // from when to when a smile may come
  blinks: number[];
  shake?: [number, number]; // the sting shaken out of the hand
  drop?: [number, number]; // the arm comes down
  tense: Key[]; // how much the body holds still
};
// prettier-ignore
const ACTING = {
  // Leaning in from the back foot they stiffen: shoulders up, the free hand
  // closing. Then it lets go: hips on, chest and head back, both hands flung
  // open, held, a smaller swing the other way, and a stand well off the door.
  zap: {
    from: "flinch",
    feet: { n: [-126, { off: 38, t: 50, x: -56, lift: 18 }], f: [4] },
    tracks: {
      hipX: [[-34, -50], [-10, -56], [-2, -62], [0, -61], [3, -28], [6, -6], [10, -4], [17, -22], [26, -14], [40, -8], [52, 6], [64, 0]],
      hipY: [[-34, -26], [-10, -28], [-2, -40], [0, -39], [3, -16], [6, -38], [10, -40], [17, -20], [26, -30], [40, -14], [58, 0]],
      lean: [[-34, 19], [-12, 21], [-2, 27], [0, 26], [3, 0], [6, -26], [10, -28], [17, -12], [26, -18], [36, -13], [50, -3], [64, 0]],
      bow: [[-34, -4], [0, -8], [6, 24], [10, 24], [17, 10], [26, 14], [46, 0]],
      nod: [[-34, 2], [-12, 0], [-2, -5], [0, -4], [3, -9], [7, 13], [10, 15], [17, -1], [25, 5], [38, 0]],
      shrug: [[-34, 0], [-14, 10], [-2, 24], [0, 24], [3, 14], [6, 22], [10, 20], [22, 12], [44, 0]],
      upperN: [[-34, -44], [-12, -50], [-2, -58], [0, -56], [3, -66], [6, -94], [10, -96], [17, -60], [26, -70], [40, -20], [56, 0]],
      bendN: [[-34, 12], [-2, 34], [0, 32], [4, 10], [7, 12], [10, 16], [17, 40], [26, 30], [46, 0]],
      handX: [[-2, 0], [0, 0], [3, -28], [6, -62], [10, -66], [17, -44], [26, -56], [38, -66]],
      handY: [[-2, 0], [0, 0], [3, 10], [6, -12], [10, -20], [17, -34], [26, -28], [38, -36]],
      handDeg: [[-2, 0], [0, 0], [3, -20], [6, -56], [10, -56], [18, -30], [26, -38], [38, -28]],
      squeeze: [[0, 0]],
      gasp: [[-34, 0], [0, 0]],
    },
    grips: {
      n: [[-30, SHAPES.ease], [-6, TIGHT], [0, TIGHT], [4, SPREAD], [18, SPREAD], [42, SHAPES.ease]],
      f: [[0, "hold"], [3, SPREAD], [28, SPREAD], [44, LOOSE], [80, LOOSE], [101, SHAPES.ease]],
    },
    blinks: [1, 30, 58, 90],
    shake: [38, 82],
    drop: [80, 101],
    tense: [[-34, 0.5], [0, 1], [24, 1], [54, 0]],
  },
  // Once bitten: hips and head stay back while the arm creeps on, stops, and
  // goes on. This time they hop back out of it and nurse the hand.
  again: {
    from: "flinch",
    feet: { n: [-40, { off: 3.5, t: 11, x: -112, lift: 26 }], f: [40, { off: 2.5, t: 9.5, x: -8, lift: 22 }] },
    tracks: {
      hipX: [[-111, 14], [-99, 12], [-88, 28], [-77, 38], [-60, 36], [-16, 38], [-12, 36], [0, 35], [3, 20], [8, -14], [13, -30], [21, -24], [43, -24]],
      hipY: [[-111, -20], [-99, -26], [-77, -32], [-60, -30], [-16, -32], [-2, -40], [0, -40], [4, -8], [7, 2], [12, -34], [20, -14], [28, -20], [43, -12]],
      lean: [[-111, -13], [-99, -18], [-88, -15], [-77, -20], [-60, -19], [-16, -20], [-10, -23], [0, -23], [3, -12], [8, -29], [12, -22], [18, -10], [27, -14], [43, -10]],
      bow: [[-111, 3], [-77, 7], [0, 7], [8, 22], [14, 8], [30, 6]],
      nod: [[-111, -2], [-99, 4], [-77, 0], [-16, -2], [-10, 4], [0, 4], [4, -7], [9, 15], [14, 4], [22, 1], [43, 1]],
      shrug: [[-111, 4], [-77, 10], [-16, 14], [-3, 22], [0, 22], [8, 24], [16, 12], [43, 5]],
      upperN: [[-111, -34], [-99, -46], [-77, -42], [-16, -44], [0, -52], [4, -62], [8, -84], [12, -76], [19, -34], [27, -46], [43, -30]],
      bendN: [[-111, 44], [-77, 58], [0, 62], [6, 22], [12, 34], [20, 52], [43, 40]],
      // a feint: on, back a little, on
      handX: [[-111, 0], [-102, 14], [-95, -16], [-88, -10], [-79, 0], [0, 0], [3, -34], [8, -66], [12, -84], [19, -80], [43, -80]],
      handY: [[-111, 0], [-95, 5], [-79, 0], [0, 0], [4, 12], [9, -10], [18, -78], [43, -86]],
      handDeg: [[-111, -4], [-95, -14], [-79, 0], [0, 0], [4, -30], [9, -58], [17, -14], [43, -6]],
      squeeze: [[2, 0], [4, 1], [7, 1], [9, 0]],
      gasp: [[-111, 0.4], [-77, 0.4], [-60, 0.25], [-16, 0.25], [-12, 0.7], [0, 0.7]],
    },
    grips: {
      n: [[-111, TIGHT], [0, TIGHT], [5, SPREAD], [16, SPREAD], [30, SHAPES.ease]],
      f: [[-111, SHY], [-90, SHY], [-76, "hold"], [0, "hold"], [3, SPREAD], [18, SPREAD], [30, LOOSE]],
    },
    blinks: [-92, -48, 34],
    shake: [15, 60],
    tense: [[-111, 0.4], [-77, 0.6], [0, 1], [24, 1], [43, 0.6]],
  },
  // Straight up on their feet, the key brought up before the eyes, and it dawns
  // on them: brows, a smile, up on the toes for a moment.
  idea: {
    from: "pose",
    free: true,
    feet: { n: [-38], f: [16] },
    tracks: {
      hipX: [[0, 0], [31, 2]],
      hipY: [[0, -8], [6, -14], [14, 4], [20, 0], [31, 1]],
      lean: [[0, 7], [5, 9], [14, -5], [21, -1], [31, -2]],
      bow: [[0, 0]],
      nod: [[0, -11], [6, -13], [14, 7], [21, 2], [31, 4]],
      shrug: [[0, 0], [6, 0], [13, 10], [22, 2], [31, 0]],
      upperN: [[0, 2], [7, 6], [15, -14], [23, -4], [31, -6]],
      bendN: [[0, 8], [14, 22], [31, 12]],
      handX: [[0, 112], [3, 114], [11, 131], [17, 126], [31, 127]],
      handY: [[0, 270], [2, 262], [11, 370], [17, 351], [31, 356]],
      handDeg: [[0, -4], [3, 8], [11, -68], [17, -49], [31, -54]],
      squeeze: [[0, 0]],
      gasp: [[0, 0]],
    },
    grips: { n: [[0, SHAPES.ease]], f: [[0, "hold"]] },
    blinks: [7.5, 27],
    tense: [[0, 0.4]],
  },
  // The key at arm's length, all the rest as far off as it goes, eyes shut.
  // It touches. Nothing. One look, and everything lets go toward the door.
  brace: {
    from: "reach",
    feet: { n: [46], f: [-66] },
    tracks: {
      hipX: [[-13, 62], [-5, 57], [0, 60], [6, 68], [12, 69], [17, 72], [22, 88], [28, 78], [33, 80]],
      hipY: [[-13, -34], [-5, -38], [0, -37], [6, -42], [12, -40], [18, -10], [22, -4], [28, -12], [33, -9]],
      lean: [[-13, -24], [-6, -29], [0, -28], [6, -31], [12, -29], [17, -8], [22, 12], [28, 6], [33, 8]],
      bow: [[0, 6], [12, 6], [19, -2], [26, 0]],
      nod: [[-13, 3], [-5, 7], [0, 5], [6, 3], [12, 5], [17, 4], [23, 17], [29, 11], [33, 13]],
      shrug: [[-13, 8], [-5, 13], [0, 12], [6, 14], [12, 13], [19, -4], [26, 2], [33, 0]],
      upperN: [[-13, -20], [-5, -30], [0, -28], [6, -34], [12, -32], [18, -50], [24, -14], [33, -26]],
      bendN: [[0, 18], [12, 22], [20, 14], [33, 8]],
      handX: [[0, 0]],
      handY: [[0, 0]],
      handDeg: [[0, 0]],
      squeeze: [[0, 1], [6.5, 1], [9, 0]],
      gasp: [[0, 0.62], [8, 0.62], [13, 0.34], [15, 0]],
    },
    grips: { n: [[0, SPREAD], [13, SPREAD], [24, SHAPES.ease]], f: [[0, "hold"]] },
    glad: [13, 18],
    blinks: [],
    tense: [[0, 0.9], [12, 0.9], [24, 0.4]],
  },
} satisfies Record<string, Acting>;
type Name = keyof typeof ACTING;
const actingOf = (name: string): Acting => {
  if (!Object.hasOwn(ACTING, name))
    throw new Error(
      `acting "${name}" is none the child knows (${Object.keys(ACTING).join(", ")})`,
    );
  return ACTING[name as Name];
};
// The light of it on whatever faces the door.
export const flashAt = through([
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
  const start: Start = { ...START, ...(p.pose as Partial<Start> | undefined) };
  const acts = el.actions;
  const flinch: Action | undefined = acts.find((a) => a.action === "flinch");
  const zapAt = flinch ? flinch.from - opens : Infinity;
  const acting = actingOf(p.acting ?? "zap");
  // a cue that never comes leaves them as they stand at first
  const cue = acts.find((a) => a.action === acting.from);
  const from0 = cue ? cue.from - opens : 1e4;
  const until = Math.min(el.end, 1e5) - opens;
  const frames = Number.isFinite(until) ? clamp(until, 60, 600) : 300;
  const kit = scoreKit(frames);
  const { n, flat, sum, blinks } = kit;

  // The face and the head as the actions want them, one after the other.
  const wanted = (t: number): Start => {
    const s = { ...start };
    for (const a of acts) {
      if (t + opens < a.from) continue;
      if (a.action === "flinch") {
        const u = t - zapAt;
        const [hit, calm] = [smooth01(u / 4), smooth01((u - 38) / 32)];
        s.mouth = lerp(lerp(s.mouth, 1, hit), 0.3, calm);
        s.eye = lerp(lerp(s.eye, 1.5, hit), 1.1, calm);
        s.brow = lerp(lerp(s.brow, 1, hit), 0.4, calm);
        s.rise = lerp(s.rise + 0.35 * hit, 0.3, calm);
      }
      if (a.action === "pose") {
        const e = phase(a, t + opens);
        for (const k of [
          "mouth",
          "eye",
          "brow",
          "rise",
          "joy",
          "nod",
          "turn",
        ] as const)
          if (a.params[k] !== undefined) s[k] = lerp(s[k], a.params[k], e);
      }
    }
    return s;
  };
  const all = Array.from({ length: n }, (_, i) => wanted(i / 4 - 60));
  const face1 = (k: keyof Start): Track => make(n, (_, i) => all[i][k]);

  const reach = (t: number) => {
    let gap = (p.gap as number | undefined) ?? GAP;
    let raised = 0;
    const lift =
      acts.find((a) => a.action === "pose" && a.params.hand)?.params.hand
        .raise ?? 0;
    for (const a of acts) {
      if (a.action === "reach")
        gap = lerp(gap, a.params.gap, phase(a, Math.max(t + opens, a.from)));
      if (a.action === "pose" && a.params.hand)
        raised = lift * phase(a, Math.max(t + opens, a.from));
    }
    const at = reachAt(hold, DOOR_FACE, gap);
    const [x, y] = wristFor(
      hold,
      [at.tip[0], at.tip[1] + lift - raised],
      at.deg,
    );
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
      Math.sin((v - a) * 0.85) *
      smooth01((v - a) / 5) *
      (1 - smooth01((v - b + 8) / 12))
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
  const grip = (side: Side) =>
    kit.grip(
      acting.grips[side].map(([t, v]) => [
        from0 + t,
        v === "hold" ? SHAPES[hold] : v,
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
    face: {
      eye: blinks(
        acting.blinks.map((b) => from0 + b),
        face1("eye").map(
          (v, i) => v * clamp((Math.abs(turn[i] - 0.5) - 0.05) / 0.12),
        ),
        2.2,
      ), // shut as the head comes round
      squeeze: z("squeeze"),
      brow: face1("brow"),
      o: mapT(
        (a, b) => Math.max(a > 0.05 ? a : 0, b > 0.2 ? b : 0),
        face1("mouth"),
        z("gasp"),
      ),
      smile: flat(0.2),
      joy: face1("joy").map((v, i) =>
        acting.glad
          ? v *
            smooth01(
              (timeOf(i) - from0 - acting.glad[0]) /
                (acting.glad[1] - acting.glad[0]),
            )
          : v,
      ),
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
