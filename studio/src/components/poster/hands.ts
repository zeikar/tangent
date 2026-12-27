import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { Piece, Tf } from "./figure";
import { add, blob, contour, mul, P, SP, turn, tube } from "./kit";

// The child's near hand, one drawing for the figure (HAND, GRIP_S) and the
// close-ups. Both have their origin at the tip that goes to the knob (finger
// or key) with the hand lying back along -x.

const { color: c } = poster;

export const HAND = 0.35; // a pointing hand's scale on the child
export const GRIP_S = 0.32; // a hand with the key
export const HAND_WRIST = 330; // tip to wrist, in the drawing's units
export const GRIP_WRIST = 500;

// Where a point of the drawing lies.
export const onHand = (tf: Tf, p: P): P => add(tf.at, turn(mul(p, tf.s ?? 1), tf.deg ?? 0));

// Pointing, seen from the little finger's side: the index reaches out on top,
// the other three curl under it and step back one by one. `curl` 0..1 draws
// the finger in.
export const pointPieces = (tf: Tf, curl = 0): Piece[] => {
  const k1: P = [-196, -46]; // the knuckle
  const c1: P = [-122, -40 - 10 * curl];
  const c2: P = [-58, -25 + 10 * curl];
  const tip: P = [-15 - 10 * curl, -8 + 36 * curl];
  const index = tube(
    [[-250, -30], k1, [-160, -46 - 4 * curl], c1, [-90, -34], c2, [lerp(c2[0], tip[0], 0.6), lerp(c2[1], tip[1], 0.55)], tip],
    [38, 28, 23.5, 24, 20.5, 20.5, 18, 14],
  );
  // knuckle to the first joint, then folded back into the palm
  const folded = (x: number, y: number, r: number, len: number) =>
    tube(
      [[x - len, y - 14], [x - len * 0.45, y - 9], [x - r * 0.4, y + 4], [x - r * 0.75, y + r * 1.05], [x - len * 0.55, y + r * 1.3]],
      [r, r * 1.03, r, r * 0.88, r * 0.7],
    );
  const back = blob([[-350, -40], [-290, -64], [-232, -74], [-196, -56], [-196, -8], [-198, 48], [-212, 96], [-270, 98], [-350, 56]] as SP[]);
  return [
    { d: index, tf, fill: c.skin, see: "hand" },
    { d: folded(-146, 8, 27, 90), tf, fill: c.skin, edge: 0.35 },
    { d: folded(-163, 46, 26, 86), tf, fill: c.skin, edge: 0.3 },
    { d: folded(-190, 80, 22, 76), tf, fill: c.skin, edge: 0.3 },
    { d: back, tf, fill: c.skin },
  ];
};

// Round a key: the palm behind it, the key, four fingers wrapped over it from
// below, and the thumb pressing down on its top. No two fingers are alike, in
// length, height or tilt; a row of equal rolls looks like a glove. `grip` 0..1
// closes them one after another from the little finger to the index.
type Finger = { x: number; top: number; low: number; r: number; tilt: number };
const FINGERS: Finger[] = [
  { x: -186, top: -40, low: 74, r: 35, tilt: 15 },
  { x: -262, top: -58, low: 92, r: 37, tilt: 8 },
  { x: -338, top: -50, low: 84, r: 36, tilt: -2 },
  { x: -409, top: -28, low: 62, r: 31, tilt: -13 },
];
// Where a charge sits on each gripping finger, and four together on the back
// of the hand before they spread.
export const gripSeat = (i: number): P => [FINGERS[i].x + 1, (FINGERS[i].top + FINGERS[i].low) / 2 - 2];
export const gripPieces = (tf: Tf, grip = 1): Piece[] => {
  const palm = blob([
    [-600, -44], [-530, -46], [-460, -66], [-390, -100], [-290, -108], [-200, -88], [-160, -40], [-166, 36], [-206, 96], [-290, 122], [-390, 112], [-460, 82], [-530, 56], [-600, 52],
  ] as SP[]);
  const key = "M0-4L-16-23Q-20-26-26-26H-430V26H-128V54Q-128 58-124 58H-108Q-104 58-104 54V26H-90V64Q-90 68-86 68H-68Q-64 68-64 64V26H-50V48Q-50 52-46 52H-34Q-30 52-30 48V24L-16 20Z";
  const finger = ({ x, top, low, r, tilt }: Finger, i: number) => {
    const u = Math.max(0, Math.min(1, grip * 2.2 - (3 - i) * 0.4));
    const t = lerp(low - 34, top, u); // its tip comes up over the key as it closes
    return tube(
      [[x - tilt - 6, low + 6], [x - tilt * 0.4 + 5, lerp(low, t, 0.36)], [x + tilt * 0.5 + 5, lerp(low, t, 0.74)], [x + tilt, t]],
      [r * 0.9, r, r * 0.98, r * 0.84],
    );
  };
  const press = Math.max(0, Math.min(1, grip * 2.2 - 1.2));
  const up = 24 * (1 - press);
  const thumb: P[] = [[-452, -34], [-396, -72], [-324, -90 - up * 0.3], [-250, -84 - up * 0.8], [-186, -54 - up]];
  const thumbR = [30, 34, 34, 32, 28];
  return [
    { d: palm, tf, fill: c.skin },
    { d: key, tf, fill: c.white, edge: 0.6, see: "key" },
    { d: "M-140-9H-38V1H-140Z", tf, fill: c.shoeFar, noRim: true }, // its groove
    ...FINGERS.map((q, i): Piece => ({ d: finger(q, i), tf, fill: c.skin, edge: 0.5, see: "hand" })).reverse(),
    { d: tube(thumb, thumbR), tf, fill: c.skin },
    { d: contour(thumb, thumbR, 0.34, 0.2), tf, fill: "none", stroke: 0.5, noRim: true },
  ];
};

// The hands of the walk and the far hand: a loose fist from the wrist, along +x.
const FIST = blob([[-12, -26], [22, -37], [58, -36], [84, -20], [90, 6], [76, 32], [42, 40], [-12, 27]] as SP[]);
export const fistPiece = (at: P, deg: number, s: number, fill: string): Piece => ({ d: FIST, tf: { at, deg, s }, fill });

// A hand's sleeve in a close-up, from its wrist out of the frame through `to`.
export const sleevePieces = (tf: Tf, wrist: number, to: P[]): Piece[] => {
  const w = (p: P) => onHand(tf, p);
  return [
    { d: tube([w([-wrist - 6, 4]), ...to], [80, ...to.map((_, i) => 104 + 26 * i)], true), fill: c.sleeve },
    { d: contour([w([-wrist - 58, -64]), w([-wrist - 66, 8]), w([-wrist - 58, 84])], [0, 0, 0], 0, 1), fill: "none", stroke: 0.6 }, // its cuff
  ];
};
