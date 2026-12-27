import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { Piece, Tf } from "./figure";
import { keyPath } from "./key";
import { add, blob, clamp, curve, ellipse, mixP, mul, P, SP, ss, tube, turn, useSafeId } from "./kit";

// The child's hands in the close-ups, large. Pointing or round a key: the left one, seen from the palm's
// side, the forearm lying back along -x and the thumb on the -y side. In the
// wide shots the same hand is jointed (jointHand.tsx).

const { color: c } = poster;

// point: the index out, the thumb on the curled middle finger. key: a fist round
// a key, the thumb pressing on its ring. The origin is the tip that goes to the
// knob; the wrist from there:
export type Hold = "point" | "key";
const WRIST: Record<Hold, P> = { point: [-422, 118], key: [-498, 103] };
// Where a point of a drawing lies.
export const onHand = (tf: Tf, p: P): P => add(tf.at, turn(mul(p, tf.s ?? 1), tf.deg ?? 0));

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
// The four fingers, index to little: the knuckle, the tip when closed, the
// thickness. They lie behind the key and close toward us, over it.
const FINGERS: { knuckle: P; tip: P; r: number }[] = [
  { knuckle: [-218, 44], tip: [-302, 42], r: 37 },
  { knuckle: [-230, 107], tip: [-312, 106], r: 39 },
  { knuckle: [-246, 170], tip: [-318, 168], r: 37 },
  { knuckle: [-278, 222], tip: [-323, 222], r: 33 },
];
const KEY = keyPath((p) => mul(p, 3.9));
// Where a charge sits on each gripping finger, index first: a stair down to the
// left, since the fingers are thinner than a sign.
export const gripSeat = (i: number): P => [-194 - 40 * i, FINGERS[i].knuckle[1]];
const BENT = 0.12;
// `grip` 0..1: the fingers curl in round the key one after another, from the
// little one to the index, and the thumb comes down on its ring last. The
// layers never change: the palm with the fingers' first halves growing out of
// it, the key, their outer halves, the thumb.
const gripPieces = (tf: Tf, grip: number): Piece[] => {
  // Each finger folds at its knuckle and at its middle joint `j`, both toward
  // us: the first half shortens until it points at us, the outer one goes on
  // round until it lies back over the palm.
  const fingers = [3, 2, 1, 0].map((i) => {
    const { knuckle: k, tip, r } = FINGERS[i];
    const u = ss(clamp(grip * 1.6 - (3 - i) * 0.2));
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

// The hand coming out of its cuff: the sleeve, which enters the frame through
// `to`, the nearest point first, its end, the dark opening, the hand in it. The
// cuff looks along the forearm; the hand bends in it.
export const closeHand = (hold: Hold, tf: Tf, to: P[], grip = 1): Piece[] => {
  const s = tf.s ?? 1;
  const wrist = onHand(tf, WRIST[hold]);
  const cuff: Tf = { at: wrist, deg: (Math.atan2(wrist[1] - to[0][1], wrist[0] - to[0][0]) * 180) / Math.PI, s };
  const under = mixP(wrist, to[0], (40 * s) / Math.hypot(to[0][0] - wrist[0], to[0][1] - wrist[1]));
  return [
    { d: tube([under, ...to], [98 * s, ...to.map((_, i) => (112 + 26 * i) * s)], true), fill: c.sleeveFar },
    { d: tube([[-96, 0], [-46, 0], [0, 0]], [86, 97, 112]) + ellipse(0, 0, 34, 112), tf: cuff, fill: c.sleeveFar, noLine: true },
    { d: ellipse(4, 0, 25, 102), tf: cuff, fill: c.night, noRim: true },
    ...(hold === "point" ? pointPieces(tf) : gripPieces(tf, grip)),
  ];
};

// ---------------------------------------------------------------- the open palm

// The child's right hand held up before the mouth, fingers up, turned so that
// the palm faces the mouth (-x) and only about 30 degrees toward us: we see the
// palm foreshortened, and the thumb's side of the hand, which is in shade. The
// near hand, since only on that one does the thumb lie on our side: on the far
// one it would stand between the mouth and the palm. Little finger furthest
// from us, index nearest. World units; the origin is on the edge that faces the
// mouth, at the height of the breath. One contour, thumb and all, traced from the
// picture the human chose, which leans as the hand does in the shots (air.ts's LEAN).
const palmAt = (x: number, y: number): P => turn([(x - 378) / 5.7, (y - 690) / 5.7], -8);
const palmTrace = (...pts: SP[]) => pts.map(([x, y, corner]): SP => (corner ? [...palmAt(x, y), 1] : palmAt(x, y)));
const line = (...pts: P[]) => pts.map(([x, y]) => palmAt(x, y));
// from the wrist up the side that faces the mouth
// prettier-ignore
const FACING: P[] = [[388, 1010], [376, 950], [366, 885], [363, 820], [367, 750], [378, 675], [391, 595], [400, 520], [402, 450], [398, 395], [397, 352], [406, 322]];
// prettier-ignore
const TIPS: SP[] = [
  [424, 309], [444, 318, 1], [448, 282], [452, 240], [464, 211], [486, 198], [508, 208, 1], [514, 180], [534, 151], [563, 140], [590, 151], [606, 180], [612, 210, 1],
  [640, 208], [663, 228], [672, 268], [684, 322], [695, 385], [699, 450], [699, 510], [700, 568, 1],
];
const PALM = {
  hand: palmTrace(
    [352, 1190, 1], [374, 1080], ...FACING, ...TIPS,
    [725, 556], [756, 553], [780, 567], [786, 596], [776, 640], [766, 700], [754, 765], [728, 832], [690, 892], [644, 948], [606, 1000], [582, 1060], [556, 1190, 1],
  ),
  // the parts that must be seen: all but the thumb
  seen: palmTrace([374, 1050, 1], ...FACING, ...TIPS, [690, 600], [660, 660], [620, 850], [560, 1050, 1]),
  // between the fingers, from the tips down, thinning out at the roots
  gaps: [
    line([449, 268], [446, 318], [452, 372], [457, 435], [455, 505], [449, 576]),
    line([516, 172], [508, 212], [511, 260], [520, 330], [524, 410], [520, 485], [513, 552]),
    line([628, 205], [610, 208], [592, 221], [580, 252], [580, 300], [589, 360], [593, 425], [590, 490], [585, 546]),
  ],
  // the side away from us: the index finger's down to the thumb, and the thumb's down to the wrist
  shade: [
    palmTrace([673, 262, 1], [674, 340], [675, 430], [671, 525], [656, 620], [640, 685], [622, 722, 1], [648, 700], [664, 650], [684, 598], [712, 562, 1], [740, 470], [730, 330], [700, 250]),
    palmTrace([790, 600, 1], [755, 668], [740, 735], [714, 802], [668, 862], [606, 914], [562, 955], [534, 1000], [512, 1050], [492, 1110], [470, 1200, 1], [640, 1200, 1], [700, 960], [800, 780]),
  ],
  // under the fingers; and from the thumb's root round its ball
  creases: [
    { pts: line([404, 697], [448, 680], [494, 668], [543, 673], [588, 667], [628, 648]), r: [0.1, 0.4, 0.5, 0.5, 0.4, 0.1] },
    { pts: line([706, 563], [681, 593], [664, 640], [650, 686], [628, 716], [578, 738], [522, 786], [484, 852], [467, 930]), r: [0.2, 0.45, 0.6, 0.7, 0.75, 0.65, 0.55, 0.4, 0.1] },
  ],
  wrist: palmAt(500, 1112),
};
// The same side again, up over the fingertips to the longest one: how far along
// x the hand begins at each height. The air lands on it.
const EDGE_AT: P[] = line([563, 140], [534, 151], [514, 185], [486, 198], [464, 211], [452, 240], [447, 290], [424, 309], ...[...FACING].reverse());
export const palmEdge = (y: number) => {
  const i = EDGE_AT.findIndex((p) => p[1] >= y);
  if (i < 1) return EDGE_AT.at(i)![0];
  const [a, b] = [EDGE_AT[i - 1], EDGE_AT[i]];
  return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
};
export const palmWrist = (tf: Tf): P => onHand(tf, PALM.wrist);
// Its warmth is a soft spot in the middle of the palm, in skin tones: a few
// patches that fade out and lie unevenly over one another, so that it has no
// rings and no edge. `warmth` 0..1: how large and how clear it is.
const SPOT: { at: P; r: P; deg: number }[] = [
  { at: [16, 18], r: [19, 36], deg: -8 },
  { at: [21, 4], r: [17, 19], deg: 24 },
  { at: [13, 33], r: [13, 22], deg: -20 },
];
const Spot: React.FC<{ warmth: number }> = ({ warmth }) => {
  const id = useSafeId();
  const k = 0.7 + 0.3 * warmth;
  return warmth <= 0 ? null : (
    <g opacity={warmth ** 2.2}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c.warmSkin} />
        <stop offset="0.45" stopColor={c.warmSkin} stopOpacity={0.72} />
        <stop offset="1" stopColor={c.warmSkin} stopOpacity={0} />
      </radialGradient>
      {SPOT.map(({ at, r, deg }, i) => (
        <ellipse key={i} rx={r[0] * k} ry={r[1] * k} fill={`url(#${id})`} transform={`translate(${at[0]} ${at[1]}) rotate(${deg})`} />
      ))}
    </g>
  );
};
export const palmPieces = (tf: Tf, warmth = 0): Piece[] => [
  {
    d: blob(PALM.hand), tf, fill: c.skin,
    in: (
      <>
        <Spot warmth={warmth} />
        {PALM.shade.map((q, i) => <path key={i} d={blob(q)} fill={c.skinShade} />)}
        {PALM.creases.map(({ pts, r }, i) => <path key={i} d={tube(pts, r)} fill={c.palmLine} />)}
      </>
    ),
    // on up between the fingertips, so that the rim of one ends before the next
    over: PALM.gaps.map((pts, i) => <path key={i} d={tube(pts, pts.map((_, k) => (k ? lerp(1, 0.6, k / (pts.length - 1)) : 0.15)))} fill={c.night} />),
  },
  // turned already, not by `tf`: the check boxes a shape before its transform
  { d: blob(PALM.seen.map((q): SP => (q[2] ? [...onHand(tf, [q[0], q[1]]), 1] : onHand(tf, [q[0], q[1]])))), fill: "none", noRim: true, noLine: true, see: "hand" },
];
