import { poster } from "../../style/theme";
import { Piece } from "./figure";
import { add, blob, P, poly, SP, tube, turn } from "./kit";

// The child's shoe, one drawing for the figure and the close-up: an off-white
// upper on a thick darker sole, bending at the ball. Origin the sole's bottom
// under the heel, toe +x, drawn about 620 long.

const { color: c } = poster;

export const SHOE = 0.17; // its scale on the child
export const BALL = 400; // where it bends
export const ANKLE: P = [150 * SHOE, -262 * SHOE];
export const SOLE = 96; // the sole's thickness

// `toe`: degrees the toes bend back up.
export const shoePieces = (at: P, deg: number, s: number, far = false, toe = 0): Piece[] => {
  const tf = { at, deg, s };
  const hinge = (p: P): P => add([BALL, 0], turn(add(p, [-BALL, 0]), -toe));
  const upper =
    blob([[34, -40, 1], [4, -60], [8, -150], [40, -284], [150, -300], [262, -280], [340, -226], [432, -176], [472, -96], [440, -50], [400, -40, 1]] as SP[]) +
    tube([hinge([400, -112]), hinge([526, -100])], [84, 72]);
  // back half with a heel that kicks out a little, then the toes' half, turned
  // up at the tip
  const r = SOLE / 2;
  const sole =
    blob([[-14, -SOLE + 4], [30, -SOLE, 1], [BALL, -SOLE, 1], [BALL + 14, -r], [BALL, 0, 1], [24, 0, 1], [-12, -12], [-26, -r]] as SP[]) +
    tube([hinge([BALL, -r]), hinge([500, -r]), hinge([602, -r - 5])], [r, r, r - 5]);
  // Bent, the upper's round end would swing out under the sole: it is cut inside
  // the sole, along both of its halves.
  const IN = 30;
  const bend = add([BALL, 0], turn([0, -IN / Math.cos((toe * Math.PI) / 360)], -toe / 2));
  const front = add(bend, turn([2000, 0], -toe));
  const clip = toe > 0 ? poly([[-2000, -IN], bend, front, [front[0], -6000], [-2000, -6000]]) : undefined;
  return [
    { d: upper, clip, tf, fill: far ? c.shoeFar : c.white },
    { d: sole, tf, fill: far ? c.soleFar : c.sole },
  ];
};
