import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { Piece, Tf } from "./figure";
import { add, blob, clamp, curve, ellipse, mixP, mul, P, poly, SP, ss, tube, turn } from "./kit";

// The child's hands, the same for the figure and for the close-ups, with the
// forearm lying back along -x and the thumb on the -y side. The child faces
// right, so the near hand is the right one, seen from its back (`fist`), and
// the far one the left, seen from the palm's side: every other drawing. A left
// hand on the near arm is wrong, however good it looks. Between two drawings it
// changes from one frame to the next, as drawn animation does: a hand's outline
// melted into another's is no hand.

const { color: c } = poster;

// point: the index out, the thumb on the curled middle finger. half: between
// pointing and open. open: startled, the fingers spread. key: a fist round a
// key, the thumb pressing on its head. Closed and at ease, plain because they
// are small: curl, the far hand, the thumb over the fingers; fist, the near hand
// from its back, the thumb showing past its front edge.
export type Hold = "point" | "half" | "open" | "key" | "curl" | "fist";
// What the far arm can hold: `fist` is a right hand, so never that one.
export type FarHold = Exclude<Hold, "fist">;
export const farHold = (hold: string): FarHold => {
  if (hold === "fist" || !Object.hasOwn(HANDS, hold)) throw new Error(`hold "${hold}" is no drawing of the child's far, left hand`);
  return hold as FarHold;
};
// Each drawing's size on the child; its wrist from its origin, which is the
// tip that goes to the knob, or the wrist; its foremost tip.
export const HANDS: Record<Hold, { s: number; wrist: P; tip: P }> = {
  point: { s: 0.27, wrist: [-422, 118], tip: [0, 0] },
  half: { s: 0.27, wrist: [0, 0], tip: [301, -172] },
  open: { s: 0.27, wrist: [0, 0], tip: [315, -234] },
  key: { s: 0.25, wrist: [-498, 103], tip: [0, 0] },
  curl: { s: 0.22, wrist: [0, 0], tip: [290, 0] },
  fist: { s: 0.22, wrist: [0, 0], tip: [290, 0] },
};
// Where a point of a drawing lies, and a drawing placed by its wrist.
export const onHand = (tf: Tf, p: P): P => add(tf.at, turn(mul(p, tf.s ?? 1), tf.deg ?? 0));
export const handAt = (hold: Hold, wrist: P, deg: number, s = HANDS[hold].s): Tf => ({
  at: add(wrist, turn(mul(HANDS[hold].wrist, -s), deg)),
  deg,
  s,
});

const EDGE = 0.5; // the line round a finger that lies on skin

// ---------------------------------------------------------------- pointing

// prettier-ignore
const POINT = {
  palm: [[-412, 44, 1], [-302, 32], [-232, 62], [-232, 182], [-270, 214], [-317, 217], [-367, 206], [-431, 214, 1], [-438, 152], [-432, 92]] as SP[],
  // the three curled fingers, middle to little, each stepped back under the last
  folded: [[[-222, 132], [-230, 84], [-194, 50], [-150, 37], [-122, 60], [-109, 96], [-117, 120], [-138, 138], [-172, 145]], [[-259, 152], [-253, 131], [-232, 120], [-182, 124], [-135, 136], [-133, 160], [-144, 180], [-170, 195], [-214, 191], [-246, 174]], [[-279, 200], [-273, 180], [-254, 169], [-212, 180], [-172, 194], [-176, 218], [-194, 234], [-222, 240], [-250, 234], [-270, 219]]] as SP[][],
  // the back of the hand, the index and the thumb in one; `thumb` is the line
  // that sets the thumb off
  back: [[-410, 42, 1], [-372, 34], [-324, 12], [-262, -20], [-194, -38], [-122, -42], [-52, -38], [-13, -24], [1, 0], [-13, 21], [-42, 27], [-92, 23], [-137, 29], [-186, 51, 1], [-168, 73], [-163, 96], [-175, 118], [-205, 129], [-236, 124], [-260, 110, 1], [-274, 140], [-306, 172], [-357, 188], [-431, 192, 1], [-437, 142], [-429, 87]] as SP[],
  thumb: [[-254, 33], [-222, 44], [-190, 62], [-168, 82], [-163, 98], [-175, 118], [-205, 129], [-236, 124], [-260, 110]] as SP[],
};
const pointPieces = (tf: Tf): Piece[] => [
  // the whole hand first, for its line and its side away from the light
  { d: blob(POINT.palm) + blob(POINT.back), tf, fill: c.skinShade, edge: EDGE },
  ...POINT.folded.map((q): Piece => ({ d: blob(q), tf, fill: c.skin, edge: EDGE, see: "hand" })).reverse(),
  { d: blob(POINT.back), tf, fill: c.skin, noLine: true, noRim: true, see: "hand" },
  { d: curve(POINT.thumb), tf, fill: "none", stroke: EDGE * 0.7, noRim: true },
];

// ---------------------------------------------------------------- startled

// One outline from the wrist over the thumb and the four fingers; `shade` is
// the hollow of the hand and its underside.
// prettier-ignore
const OPEN: Record<"open" | "half", { hand: SP[]; shade: SP[] }> = {
  open: {
    hand: [[-11, -67, 1], [19, -87], [37, -126], [44, -172], [52, -214], [79, -238], [107, -258], [129, -250], [133, -229], [118, -204], [108, -184], [120, -164, 1], [149, -180], [171, -210], [201, -240], [239, -260], [277, -263], [307, -250], [317, -228], [299, -210], [269, -208], [233, -196], [205, -148, 1], [241, -168], [285, -184], [329, -180], [361, -158], [369, -136], [349, -120], [323, -125], [289, -133], [257, -118], [235, -94, 1], [287, -97], [331, -82], [358, -52], [362, -28], [343, -15], [321, -27], [299, -44], [269, -46], [236, -28, 1], [279, -8], [303, 26], [307, 54], [289, 69], [268, 56], [253, 30], [223, 17], [183, 19], [133, 33], [83, 33], [45, 50], [19, 70, 1], [-3, 34], [-16, -16]] as SP[],
    shade: [[120, -164, 1], [159, -178], [203, -152], [235, -96], [236, -34], [223, 18], [133, 40], [83, 40], [42, 58], [12, 78, 1], [3, 50, 1], [57, 20], [109, -18], [141, -68], [142, -122]] as SP[],
  },
  half: {
    hand: [[-11, -67, 1], [19, -84], [39, -112], [49, -148], [63, -180], [93, -200], [121, -198], [129, -180], [116, -158], [109, -142], [121, -130, 1], [153, -158], [191, -184], [237, -198], [281, -192], [303, -172], [297, -152], [271, -148], [241, -144], [215, -118, 1], [253, -130], [293, -126], [313, -104], [305, -82], [277, -78], [249, -84], [227, -68, 1], [261, -68], [291, -54], [297, -32], [281, -16], [255, -22], [227, -22, 1], [253, -10], [267, 12], [259, 34], [235, 38], [203, 28], [157, 30], [107, 40], [59, 48], [19, 70, 1], [-3, 34], [-16, -16]] as SP[],
    shade: [[121, -130, 1], [159, -142], [209, -120], [229, -68], [227, -22], [205, 30], [147, 36], [107, 48], [47, 60], [12, 78, 1], [3, 50, 1], [57, 22], [103, -10], [129, -54], [131, -100]] as SP[],
  },
};
const openPieces = (kind: "open" | "half", tf: Tf): Piece[] => [
  { d: blob(OPEN[kind].hand), tf, fill: c.skin, edge: EDGE, in: <path d={blob(OPEN[kind].shade)} fill={c.skinShade} />, see: "hand" },
];

// ---------------------------------------------------------------- the fist

// prettier-ignore
const GRIP = {
  hand: [[-495, 12, 1], [-468, 8], [-428, -30], [-376, -67], [-316, -87], [-264, -78], [-220, -58], [-198, 10], [-188, 60], [-200, 120], [-220, 180], [-254, 230], [-318, 245], [-368, 238], [-416, 225], [-460, 201], [-495, 195, 1], [-509, 150], [-512, 90], [-506, 40]] as SP[],
  // the hollow of the palm: it ends before the fingers' roots, or its edge would
  // cut them off
  shade: [[-303, -4, 1], [-262, 0], [-236, 40], [-232, 100], [-242, 160], [-268, 212], [-300, 280, 1], [-440, 280, 1], [-424, 222], [-406, 178], [-384, 132], [-352, 88], [-326, 42]] as SP[],
  thumb: [[-376, -67], [-316, -87], [-264, -77], [-218, -60], [-190, -40], [-188, -20], [-206, -1], [-238, 8], [-273, 4], [-303, -4, 1], [-348, 10], [-388, -20]] as SP[],
  line: [[-256, -76], [-220, -61], [-190, -40], [-188, -20], [-206, -1], [-238, 8], [-273, 4], [-303, -4]] as SP[],
};
// Small and swinging, a hand is one shape: more lines would flicker.
// prettier-ignore
const FIST = {
  hand: [[-8, -86, 1], [60, -104], [140, -124], [214, -112], [268, -70], [290, -8], [284, 60], [254, 108], [196, 130], [120, 118], [56, 98], [-8, 90, 1], [-22, 40], [-22, -40]] as SP[],
  thumb: [[40, -84], [118, -132], [200, -138]] as P[],
  lines: {
    // from the back: the gaps between the first joints, at the knuckles
    fist: [[[288, -20], [252, -26], [214, -18]], [[284, 42], [248, 38], [212, 46]]] as SP[][],
    // from the palm: the thumb, lying along the front
    curl: [[[66, -44], [126, -28], [184, -30], [220, -52], [222, -82]]] as SP[][],
  },
};
const fistPieces = (kind: "fist" | "curl", tf: Tf): Piece[] => [
  // from the back the thumb is behind the hand: only its outer side shows
  ...(kind === "fist" ? [{ d: tube(FIST.thumb, [34, 36, 30]), tf, fill: c.skin, edge: EDGE }] : []),
  { d: blob(FIST.hand), tf, fill: c.skin, edge: EDGE },
  ...FIST.lines[kind].map((q): Piece => ({ d: curve(q), tf, fill: "none", stroke: EDGE, noRim: true })),
];
// The four fingers, index to little: the knuckle, the tip when closed, the
// thickness. They lie behind the key and close toward us, over it.
const FINGERS: { knuckle: P; tip: P; r: number }[] = [
  { knuckle: [-218, 44], tip: [-302, 42], r: 37 },
  { knuckle: [-230, 107], tip: [-312, 106], r: 39 },
  { knuckle: [-246, 170], tip: [-318, 168], r: 37 },
  { knuckle: [-278, 222], tip: [-323, 222], r: 33 },
];
const BLADE: P[] = [[-160, 24], [-133, 24], [-118, 11], [-103, 24], [-89, 13], [-74, 24], [-56, 11], [-37, 24], [0, 0], [-26, -23], [-160, -23]];
const KEY = ellipse(-212, -3, 70, 70) + poly(BLADE);
// Where a charge sits on each gripping finger, index first: a stair down to the
// left, since the fingers are thinner than a sign.
export const gripSeat = (i: number): P => [-194 - 40 * i, FINGERS[i].knuckle[1]];
const BENT = 0.12;
// `grip` 0..1: the fingers curl in round the key one after another, from the
// little one to the index, and the thumb comes down on its head last. The
// layers never change: the palm with the fingers' first halves growing out of
// it, the key, their outer halves, the thumb.
const gripPieces = (tf: Tf, grip: number): Piece[] => {
  // Each finger folds at its knuckle and at its middle joint `j`, both toward
  // us: the first half shortens until it points at us, the outer one goes on
  // round until it lies back over the palm.
  const fingers = [3, 2, 1, 0].map((i) => {
    const { knuckle: k, tip, r } = FINGERS[i];
    const u = ss(clamp(grip * 2.4 - (3 - i) * 0.35));
    const cos = Math.cos(Math.PI * u);
    const j = add(k, [(82 - 6 * i) * Math.cos((Math.PI / 2) * u), 2 - 10 * (1 - u)]);
    const long = cos > 0 ? 72 - 6 * i : k[0] - tip[0];
    const dx = long * cos;
    const t = add(j, [Math.abs(dx) < 1 ? 1 : dx, lerp(12, tip[1] - k[1] - 2, u)]);
    return { u, r, root: tube([k, j], [r, r]), outer: tube([j, mixP(j, t, 0.5), t], [r, r + 1, r - 1 - 6 * (1 - u)]) };
  });
  const up = 30 * (1 - clamp(grip * 2.4 - 1.4)); // the thumb, off the key
  const lift = (q: SP[]) => q.map((p) => (p[0] > -280 && p[1] < 12 ? [p[0], p[1] - (up * (p[0] + 280)) / 90, ...p.slice(2)] : p) as SP);
  const palm = { d: blob(lift(GRIP.hand)), tf, fill: c.skin };
  return [
    { ...palm, edge: EDGE },
    ...fingers.map((f): Piece => ({ d: f.root + (f.u < 0.5 ? f.outer : ""), tf, fill: c.skin, edge: EDGE, see: f.u > BENT ? undefined : "hand" })),
    // the palm once more, with no line: the fingers grow out of it
    { ...palm, noLine: true, noRim: true, in: <path d={blob(GRIP.shade)} fill={c.skinShade} /> },
    { d: KEY, tf, fill: c.white, edge: EDGE * 1.2, free: true, see: "key" },
    // each once it bends, still clear of the key: with it comes the joint's line
    ...fingers.filter((f) => f.u > BENT).map((f): Piece => ({ d: f.outer, tf, fill: c.skin, edge: EDGE, see: "hand" })),
    { d: blob(lift(GRIP.thumb)), tf, fill: c.skin, noLine: true, noRim: true },
    { d: curve(lift(GRIP.line)), tf, fill: "none", stroke: EDGE * 0.7, noRim: true },
  ];
};

// A hand in one of its drawings, coming out of its cuff: the sleeve's end, the
// dark opening, the hand in it. The cuff looks along the forearm, which comes
// from `from`; the hand bends in it.
export const handPieces = (hold: Hold, tf: Tf, from: P, o: { grip?: number; sleeve?: string } = {}): Piece[] => {
  const wrist = onHand(tf, HANDS[hold].wrist);
  const cuff: Tf = { at: wrist, deg: (Math.atan2(wrist[1] - from[1], wrist[0] - from[0]) * 180) / Math.PI, s: tf.s };
  return [
    { d: tube([[-96, 0], [-46, 0], [0, 0]], [86, 97, 112]) + ellipse(0, 0, 34, 112), tf: cuff, fill: o.sleeve ?? c.sleeve, noLine: true },
    { d: ellipse(4, 0, 25, 102), tf: cuff, fill: c.night, noRim: true },
    ...(hold === "point"
      ? pointPieces(tf)
      : hold === "open" || hold === "half"
        ? openPieces(hold, tf)
        : hold === "fist" || hold === "curl"
          ? fistPieces(hold, tf)
          : gripPieces(tf, o.grip ?? 1)),
  ];
};

// The far hand in a close-up with its sleeve, which comes into the frame through `to`,
// the nearest point first.
export const closeHand = (hold: Hold, tf: Tf, to: P[], grip?: number): Piece[] => {
  const s = tf.s ?? 1;
  const wrist = onHand(tf, HANDS[hold].wrist);
  const cuff = mixP(wrist, to[0], (40 * s) / Math.hypot(to[0][0] - wrist[0], to[0][1] - wrist[1]));
  return [{ d: tube([cuff, ...to], [98 * s, ...to.map((_, i) => (112 + 26 * i) * s)], true), fill: c.sleeveFar }, ...handPieces(hold, tf, to[0], { grip, sleeve: c.sleeveFar })];
};
