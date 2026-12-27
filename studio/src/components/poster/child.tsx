import React from "react";
import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import { Figure, Piece, tfOf } from "./figure";
import { FarHold, handAt, handPieces, HANDS, Hold, onHand } from "./hands";
import { add, blob, ellipse, joint, mark, mixP, mul, P, poly, SP, tube, turn, unit } from "./kit";
import { ANKLE, SHOE, shoePieces } from "./shoe";

// The channel's recurring child, one rig from close-up to full figure: messy
// dark mop, mustard sweater, blue jeans, off-white shoes. Flat shapes, no line
// inside the figure. World units: y = 0 is the ground, the child is about 760
// tall to the hair.

const { color: c } = poster;

export type Foot = { heel: P; deg: number; toe?: number }; // the sole under the heel, the shoe's angle (toe down +), and how far the toes bend back up
export type Pose = {
  at: P; // the ground under the hips
  hip: number; // the hips' height
  lean: number; // torso, degrees forward
  bend: number; // px the chest curves forward of the hips, on top of the lean
  squash: number; // torso height, 1 at rest
  head: { off: P; deg: number };
  footN: Foot;
  footF: Foot;
  handN: { wrist: P; deg: number }; // the right hand; the elbow is solved from the wrist
  handF: { wrist: P; deg: number }; // the left hand, which does the reaching: its palm's side faces us
  open: number; // 0 side on .. 1 three-quarter, arms clear of the chest. It changes the far forearm's length: cut between the two
  twist: number; // px the near shoulder comes forward and the far one goes back
  hips: number; // the same for the hip joints
  hold: FarHold; // the far hand's drawing; the near one is always closed, seen from its back
  grip?: number; // round a key: 0 loose, the fingers still open .. 1 (default) closed
  mouth: number; // 0 a closed smile .. 1 a wide "o"
  joy?: number; // 0 (default) .. 1: the smile grows from cheek to cheek, and past three quarters the eye shuts for it
  eye: number; // 1 at rest, larger when startled, 0 shut
  brow: number; // 0 .. 1 raised: the eye rides up with it
  rise: number; // hair standing up, 0 .. 1.2
  hairLag: number; // degrees the locks trail behind
};

export const BUILD = { leg: 126, shoe: 0.96, arm: 1.08 }; // half a leg's length, the shoe's and the arm's scale

// ---------------------------------------------------------------- head

// The mop: a short round mass whose edge breaks into clumps of unlike sizes
// that lean different ways. Each point is [x, y at rest, x, y standing up, 1
// where clumps part], for a skull of 100. Evenly spaced they make a star; cut
// in deeply they look like ears.
const MOP: readonly (readonly [number, number, number, number, 1?])[] = [
  [84, -58, 84, -66, 1], [104, -48, 112, -62], [118, -22, 138, -44], [134, -28, 156, -54], [146, -76, 162, -104], [124, -114, 134, -134], [94, -122, 98, -138, 1],
  [124, -136, 136, -160], [134, -158, 142, -190], [106, -180, 108, -212], [68, -178, 68, -206], [40, -154, 42, -168, 1],
  [36, -186, 36, -212], [8, -216, 2, -252], [-18, -212, -30, -246], [-20, -180, -30, -198], [-30, -160, -34, -170, 1],
  [-68, -174, -76, -194], [-114, -158, -128, -182], [-146, -128, -164, -152], [-146, -108, -164, -126], [-122, -92, -128, -102, 1],
  [-158, -84, -170, -102], [-192, -74, -212, -98], [-200, -50, -222, -70], [-172, -26, -186, -40], [-142, -18, -146, -26, 1],
  [-164, 8, -174, -4], [-172, 44, -190, 28], [-154, 58, -172, 48], [-126, 48, -132, 44, 1],
  [-134, 78, -148, 70], [-122, 98, -136, 94], [-94, 96, -100, 94], [-62, 84, -62, 84, 1],
  [-50, 96, -50, 96], [-38, 86, -38, 86], [-50, 34, -50, 34, 1], [-38, 4, -38, 4], [-14, 40, -14, 36, 1],
  [2, -4, 2, -8], [20, -40, 20, -44], [50, -60, 50, -66],
];
const mopPoints = (rise: number, lag: number): SP[] => {
  // levels off at about half: further up, the clumps turn into long spikes
  const k = 0.55 * Math.tanh(Math.max(0, rise) / 0.55);
  return MOP.map(([x0, y0, x1, y1, part]) => {
    const p: P = [lerp(x0, x1, k) + 16, lerp(y0, y1, k) + 22];
    // the ends trail, the roots don't
    const q = add(turn(p, lag * Math.max(0, Math.min(1.1, (Math.hypot(p[0], p[1]) - 105) / 60))), [-16, -22]);
    return part ? [q[0], q[1], 1] : [q[0], q[1]];
  });
};
const face = blob([
  [40, -90], [76, -64], [90, -32], [93, -14], [105, -6], [113, 6], [107, 19], [98, 26], [101, 42], [97, 64], [77, 88], [38, 100], [-8, 93], [-44, 66], [-52, 20], [-30, -50],
] as SP[]);
const ear = blob([[-66, 20], [-58, -4], [-34, -10], [-16, 6], [-16, 30], [-34, 50], [-56, 44]] as SP[]);

const headDeg = (p: Pose) => p.lean * 0.5 + p.head.deg;
// Where two locks part behind the neck, by their points in MOP.
const NAPE = [29, 30, 31] as const;
const nape = (p: Pose): P[] => {
  const mop = mopPoints(p.rise, p.hairLag);
  return NAPE.map((i) => [mop[i][0], mop[i][1]]);
};
// The middle of that notch, in the world.
export const napeAt = (p: Pose): P => {
  const [a, b, d] = nape(p);
  return add(bodyPoints(p).head, turn(mul(add(add(a, b), d), 1 / 3), headDeg(p)));
};
const headPieces = (p: Pose, closed = false): Piece[] => {
  const tf = { at: bodyPoints(p).head, deg: headDeg(p) };
  const { mouth: m, eye: e, joy = 0 } = p;
  const j = joy * (1 - m); // no smile on an "o"
  return [
    {
      d: face,
      tf,
      fill: c.skin,
      see: "face",
      over: (
        <g fill={c.night}>
          {j > 0.75 ? (
            <path d={mark([47, 0], [76, -3], 8, -0.36, 0.45)} />
          ) : e > 0.12 ? (
            <ellipse cx={61} cy={-4 - 5 * p.brow} rx={6.6 + (e - 1) * 7} ry={12.5 * e} transform="rotate(9 61 -4)" />
          ) : (
            <path d={mark([48, -2], [72, -4], 6, 0.2)} />
          )}
          {m > 0.06 ? (
            <ellipse rx={4.5 + 6.5 * m} ry={5 + 11 * m} transform="translate(77 58) rotate(14)" />
          ) : (
            <path d={mark([lerp(66, 45, j), lerp(54, 46, j)], [lerp(91, 95, j), lerp(50, 39, j)], lerp(6.5, 13, j), lerp(0.17, 0.34, j), 0.3)} />
          )}
        </g>
      ),
    },
    ...(closed ? [{ d: poly(nape(p)), tf, fill: c.night, noRim: true }] : []),
    { d: blob(mopPoints(p.rise, p.hairLag)), tf, fill: c.night },
    { d: ear, tf, fill: c.skin, noRim: true },
  ];
};
// The hair's outline, for keeping it in the frame.
export const hairPoints = (p: Pose): P[] =>
  mopPoints(p.rise, p.hairLag).map((q) => add(bodyPoints(p).head, turn([q[0], q[1]], headDeg(p))));

// ---------------------------------------------------------------- body

const TORSO = { w: 0.96, h: 0.82 };
const FAR_HIP: P = [14, -10];
export const UPPER_ARM = 70;
export const FOREARM = 66;
const REACH = 102; // the far forearm side on, drawn long so that it comes well clear of the chest
export const GROUND = { n: 8, f: -14 } as const; // the floor line each foot stands on

// A point of the torso, from the hips up along a spine that curves to the
// collar and runs straight on from there; and the head's center.
export const bodyPoints = (p: Pose) => {
  const hips: P = [p.at[0], p.at[1] - p.hip];
  const curve = (y: number) => {
    const t = Math.max(0, -y / 200);
    return p.bend * (t < 1 ? t * t : 2 * t - 1);
  };
  const up = (x: number, y: number): P => add(hips, turn([x * TORSO.w + curve(y), y * TORSO.h * p.squash], p.lean));
  return { hips, up, head: add(up(17, -328), p.head.off) };
};
export const shoulders = (p: Pose): { n: P; f: P } => ({
  n: [lerp(-74, -78, p.open) + p.twist, lerp(-104, -146, p.open)],
  f: [lerp(30, 70, p.open) - p.twist, -146],
});

// A leg's knee, bones of equal length. The last bit of bend is taken out before
// the leg is at full reach: 2% short of it a knee still stands 25 px out, so a
// straight leg would never look straight, and would snap on its way there.
const kneeOf = (hip: P, ankle: P): P => {
  const l = BUILD.leg;
  const d: P = [ankle[0] - hip[0], ankle[1] - hip[1]];
  const reach = Math.hypot(...d) / (2 * l);
  const u = Math.max(0, Math.min(1, (reach - 0.9) / 0.085));
  const out = l * Math.sqrt(Math.max(0, 1 - reach * reach)) * (1 - u * u * (3 - 2 * u));
  const n = unit(d);
  return [hip[0] + d[0] / 2 + n[1] * out, hip[1] + d[1] / 2 - n[0] * out];
};
const ankleOf = (f: Foot) => add(f.heel, turn(mul(ANKLE, BUILD.shoe), f.deg));

// The limbs' joints, for whatever rides on them.
export const nearArm = (p: Pose) => {
  const sh = bodyPoints(p).up(...shoulders(p).n);
  return { sh, elbow: joint(sh, p.handN.wrist, UPPER_ARM * BUILD.arm, FOREARM * BUILD.arm), wrist: p.handN.wrist };
};
export const farArm = (p: Pose) => {
  const sh = bodyPoints(p).up(...shoulders(p).f);
  const fore = lerp(REACH, FOREARM, p.open) * BUILD.arm;
  return { sh, elbow: joint(sh, p.handF.wrist, UPPER_ARM * BUILD.arm, fore), wrist: p.handF.wrist };
};
export const nearLeg = (p: Pose) => {
  const hip = bodyPoints(p).up(-10 + p.hips, 14);
  const ankle = ankleOf(p.footN);
  return { hip, knee: kneeOf(hip, ankle), ankle };
};
// The far hand's drawing in its place, its foremost tip, and the wrist that
// brings a pointing finger's or a key's tip to `tip`.
const handOf = (p: Pose) => handAt(p.hold, p.handF.wrist, p.handF.deg);
export const tipOf = (p: Pose): P => onHand(handOf(p), HANDS[p.hold].tip);
export const wristAt = (hold: Hold, tip: P, deg: number): P => add(tip, turn(mul(HANDS[hold].wrist, HANDS[hold].s), deg));

// `dim`: the legs are down in the dark, where a rim would be a stray line.
// `closed`: so is the notch in the hair behind the neck, and it is filled.
// In drawing order; the far leg apart, for its shadow.
const childParts = (p: Pose, dim = false, closed = false): { farArm: Piece[]; farLeg: Piece[]; rest: Piece[] } => {
  const { up } = bodyPoints(p);
  const leg = (f: Foot, hip: P, far: boolean): Piece[] => {
    const seat = add(hip, turn([0, -34], p.lean)); // starts inside the sweater, so no corner shows at the hem
    const a = ankleOf(f);
    const knee = kneeOf(hip, a);
    const s = unit([a[0] - knee[0], a[1] - knee[1]]);
    return [
      { d: tube([add(a, mul(s, -24)), add(a, mul(s, 10))], [14, 13], true), fill: far ? c.skinDeep : c.skin },
      ...shoePieces(f.heel, f.deg, SHOE * BUILD.shoe, far, f.toe),
      { d: tube([seat, hip, knee, add(a, mul(s, -4))], [40, 38, 28, 21], true), fill: far ? c.denimDeep : c.denim, noRim: dim },
    ];
  };
  // one tapered shape, round at the shoulder, cut square at the wrist
  const limb = (sh: P, el: P, w: P) => ellipse(sh[0], sh[1], 33, 33) + tube([sh, el, w], [33, 29, 23], true);
  const { sh: shN, elbow: elN, wrist: wN } = nearArm(p);
  const { sh: shF, elbow: elF, wrist: wF } = farArm(p);
  const armN = limb(shN, elN, wN);
  const tw = p.open * (p.twist - 25) * 0.16; // the chest turns with the shoulders
  const torso = blob([
    up(-50 + tw, -200), up(8 + tw, -208), up(62 + tw, -196), up(88 + tw, -150), up(96 + tw * 0.4, -70), up(94, 8), [...up(84, 24), 1] as SP, [...up(-84, 24), 1] as SP, up(-98, 6), up(-98 + tw * 0.4, -70), up(-84 + tw, -150),
  ] as SP[]);
  const farArmPieces = [
    { d: limb(shF, elF, wF), fill: c.sleeveFar },
    ...handPieces(p.hold, handOf(p), elF, { grip: p.grip, sleeve: c.sleeveFar }),
  ];
  const rest = [
    ...leg(p.footN, up(-10 + p.hips, 14), false),
    { d: armN, fill: c.sleeve }, // the near sleeve's line and rim, where it stands clear of the body
    { d: torso, fill: c.amber },
    ...headPieces(p, closed),
    { d: tube([up(-46, -210), up(12, -202), up(66, -212)], [25, 27, 25]), fill: c.sleeve }, // collar
    { d: armN, fill: c.sleeve, noRim: true },
    ...handPieces("fist", handAt("fist", wN, p.handN.deg), elN),
  ];
  return { farArm: farArmPieces, farLeg: leg(p.footF, up(FAR_HIP[0] - p.hips, FAR_HIP[1]), true), rest };
};
const childPieces = (p: Pose, dim?: boolean, closed?: boolean): Piece[] => {
  const { farArm: arm, farLeg, rest } = childParts(p, dim, closed);
  return [...arm, ...farLeg, ...rest];
};

export const Child: React.FC<{ pose: Pose; shade?: number; dim?: boolean; closed?: boolean }> = ({ pose, shade, dim, closed }) => (
  <Figure pieces={childPieces(pose, dim, closed)} rim={poster.rim} line={poster.line} outline shade={shade} />
);

// The child's shadow: its own outline, hair and all, laid on the floor in one
// color. It falls toward us 0.42 per unit of height and aside 0.52; much less
// of the first and the outline is squashed past knowing. A stroke rounds it
// off: laid flat, every small notch would turn into a splinter.
export const ChildShadow: React.FC<{ pose: Pose }> = ({ pose }) => {
  const [lay, slant] = [0.42, 0.52];
  const { farArm: arm, farLeg, rest } = childParts(pose);
  // Laid down from the floor line `g`. The far leg has its own, or its shadow
  // would lie apart from the shoe; a little in front of it, so that some shows.
  const laid = (g: number, pieces: Piece[]) => (
    <g transform={`matrix(1 0 ${slant} ${-lay} ${-slant * g} ${g * (1 + lay)})`}>
      {pieces.map((p, i) => (
        <path key={i} d={p.d} transform={tfOf(p.tf)} strokeWidth={16 / (p.tf?.s ?? 1)} />
      ))}
    </g>
  );
  return (
    <g fill={c.rugShade} stroke={c.rugShade} strokeLinejoin="round">
      {laid(GROUND.f + 3, farLeg)}
      {laid((GROUND.n + GROUND.f) / 2, [...arm, ...rest])}
    </g>
  );
};

// ---------------------------------------------------------------- charges

// Where charge i (0..3) sits, each riding on its own part. In the walk: crown,
// back of the hair, near shoulder, near shin; the near arm sweeps all of the
// torso, so a sign on the chest or the back can't stay clear. In the hook's
// framing, which cuts the legs, the fourth sits on the sweater's chest.
export const BODY_CHARGE_R = 42;
export const HOOK_CHARGE_R = 25;
export const bodySlot = (p: Pose, i: number): P => {
  const hair = (q: P) => add(bodyPoints(p).head, turn(q, headDeg(p) + p.hairLag * 0.3));
  if (i === 0) return hair([-28, -124]);
  if (i === 1) return hair([-112, -20]);
  if (i === 2) return mixP(nearArm(p).sh, nearArm(p).elbow, 0.22);
  return mixP(nearLeg(p).knee, nearLeg(p).ankle, 0.14);
};
export const hookSlot = (p: Pose, i: number): P => (i < 3 ? bodySlot(p, i) : bodyPoints(p).up(44, -96));
