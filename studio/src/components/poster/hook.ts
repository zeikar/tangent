import { lerp } from "../../storyboard/timeline";
import { hairPoints, Pose, wristAt } from "./child";
import { mixP, outCubic, P, ramp, spring, ss } from "./kit";

// The child at the door, side on, reaching for the knob: the hook and every
// shot that comes back to its framing.

export const DOOR = 230; // the door's edge from the child's spot
export const TIP: P = [166, -397]; // the fingertip at the spark

// Where the reaching tip is `gap` px short of the knob's face, and the hand's
// angle there: further off the hand is lower and the arm more bent.
export const reachAt = (hold: Pose["hold"], face: P, gap: number): { tip: P; deg: number } =>
  hold === "key"
    ? { tip: [face[0] - gap, -396 + 0.46 * gap], deg: -12 }
    : { tip: [face[0] - gap, TIP[1] + 0.35 * Math.max(0, gap - 61)], deg: -4 };

export const hookPose = (hold: Pose["hold"], tip: P, deg: number): Pose => ({
  at: [0, 0],
  hip: 291,
  lean: 7,
  bend: 0,
  squash: 1,
  head: { off: [0, 2], deg: 1 },
  footN: { heel: [-34, 8], deg: 0 },
  footF: { heel: [22, -14], deg: 0 },
  handN: { wrist: wristAt(hold, tip, deg), deg },
  handF: { wrist: [8, -356], deg: 40 }, // behind the body: below the hem it would be a smudge in the dark
  open: 0,
  twist: 0,
  hips: 0,
  hold,
  mouth: 0.72,
  eye: 1.05,
  brow: 0.55,
  rise: 0.3,
  hairLag: 0,
});

// The start, `t` seconds after it: the hand snaps back, the body after it, the
// hair last and loosest. The body goes back little (the framing holds the back
// of the hair), the arm does the rest. Later the arm comes down and the face
// calms.
export const flinched = (p: Pose, t: number): Pose => {
  if (t <= 0) return p;
  const q = spring(t, 1.7, 6);
  const h = spring(t - 0.06, 1.5, 4.2);
  const face = outCubic(ramp(t, 0, 0.16));
  const calm = ss(ramp(t, 1.25, 2.3));
  const deg0 = p.handN.deg;
  const tip0: P = [p.handN.wrist[0], p.handN.wrist[1]];
  const back = mixP(tip0, [tip0[0] - 42, tip0[1] + 22], q);
  return {
    ...p,
    hip: p.hip - 3 * q,
    lean: p.lean - 3 * q,
    head: { off: [p.head.off[0] + 2 * q, p.head.off[1] - 3 * q], deg: p.head.deg - 3 * q },
    handN: { wrist: mixP(back, [4, -262], calm), deg: lerp(deg0 + 9 * q, 58, calm) },
    handF: { wrist: mixP(p.handF.wrist, [62, -288], calm), deg: lerp(p.handF.deg, 70, calm) },
    // drawing after drawing: caught half open, spread, and later let go again.
    // A hand round a key stays closed on it.
    hold: p.hold === "key" ? "key" : t < 0.05 ? "point" : t < 0.12 ? "half" : calm < 0.35 ? "open" : calm < 0.6 ? "half" : "fist",
    mouth: lerp(lerp(p.mouth, 1, face), 0.3, calm),
    eye: lerp(lerp(p.eye, 1.35, face), 1.1, calm),
    brow: lerp(lerp(p.brow, 1, face), 0.4, calm),
    rise: lerp(p.rise + 0.35 * h, 0.3, calm),
    hairLag: p.hairLag + 2 * q - 8 * (h - q),
  };
};
// How far the body carries the hair back, for the framing.
export const hairSpan = (p: Pose) => {
  const pts = hairPoints(p);
  return { left: Math.min(...pts.map((q) => q[0])), top: Math.min(...pts.map((q) => q[1])) };
};
