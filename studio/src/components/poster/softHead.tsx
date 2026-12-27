import { lerp } from "../../storyboard/timeline";
import { poster } from "../../style/theme";
import type { Pose } from "./body";
import type { Coat } from "./child";
import { add, blob, clamp, flow, mixP, mul, P, SP, ss, turn } from "./kit";

// The child's head for the close-ups, in profile only: a softer face than the
// wide shots', whose head would fill a frame with a comb of fat lobes, and a
// mouth on the profile's own outline. In the head's units (child.tsx, y up),
// traced from the picture the human chose (episode 008).

const { color: c } = poster;

// How much of each mouth it is; what is left to 1 is shut.
export type Lips = { hoo: number; haa: number };
export const LIPS_AT: P = [155.5, -46.5]; // the opening's middle, at the front of the pushed-out lips

const at = (x: number, y: number): P => [(x - 1217) / 4.9 + 146, (1055 - y) / 4.9 - 45];
const trace = (...pts: SP[]) => pts.map(([x, y, corner]): SP => (corner ? [...at(x, y), 1] : at(x, y)));
const plain = (pts: SP[]) => pts.map(([x, y]): P => [x, y]);

// ---------------------------------------------------------------- the hair

// The whole cut is one outline and a few strands, so another one can take its
// place; points with a 1 are the tips of locks and the notches between them.
export type Hair = { cut: SP[]; lift: number[]; strands: { pts: SP[]; root: P }[] };
// prettier-ignore
const SHORT: Hair = {
  // from the front lock's tip along the fringe to the ear, round the nape and
  // over the back to the crown
  cut: trace(
    [1275, 522, 1], [1255, 487], [1212, 450, 1], [1240, 510], [1252, 565], [1248, 620], [1233, 668, 1], [1229, 636], [1219, 610, 1],
    [1204, 676], [1168, 727, 1], [1175, 640], [1166, 562], [1144, 492, 1], [1110, 540], [1058, 584], [990, 608, 1], [1024, 556], [1046, 497, 1],
    [998, 552], [940, 592], [874, 615, 1], [850, 676], [813, 733], [757, 780, 1], [760, 766], [764, 752, 1], [726, 822], [708, 925, 1],
    [676, 890], [640, 850], [600, 1000], [615, 1082, 1], [598, 1105], [573, 1118], [568, 1160], [545, 1207, 1], [515, 1176], [477, 1150, 1],
    [474, 1172], [461, 1188, 1], [420, 1140], [357, 1092, 1], [361, 1104], [369, 1115, 1], [290, 1072], [219, 990, 1], [221, 1006], [227, 1020, 1],
    [152, 935], [118, 806, 1], [114, 832], [111, 860, 1], [80, 780], [77, 690], [95, 590, 1], [66, 636], [52, 684, 1], [50, 600], [78, 490],
    [136, 385], [218, 298], [320, 246], [400, 196], [470, 164], [560, 134], [690, 120], [820, 138], [940, 180], [1030, 228], [1077, 262, 1], [1032, 252], [985, 238, 1],
    [1080, 278], [1160, 335], [1222, 405],
  ),
  // how far a surprise lifts each of the first points: the fringe off the brow, in
  // full at its middle and not at all at the front lock, which hangs from the crown
  lift: [0, 0, 0, 0, 0, 0.3, 0.55, 0.55, 0.55, 0.7, 0.85, 0.85, 0.8, 0.7, 1, 1, 1, 1, 1, 1, 0.7, 0.4, 0.15],
  strands: [
    { root: at(330, 238), pts: trace([365, 262, 1], [300, 243], [225, 256], [160, 296], [122, 340, 1], [152, 272], [214, 222], [290, 208], [352, 222], [385, 240, 1]) },
    { root: at(364, 225), pts: trace([346, 262, 1], [349, 170], [382, 105], [432, 71], [495, 58, 1], [432, 92], [388, 145], [375, 222], [400, 262, 1]) },
    { root: at(440, 190), pts: trace([372, 224, 1], [430, 160], [512, 112], [580, 97], [635, 98, 1], [572, 113], [512, 152], [470, 205, 1]) },
  ],
};
const hairOf = ({ cut, lift, strands }: Hair, p: Pose): SP[][] => [
  cut.map((q, i): SP => {
    const y = q[1] + 16 * p.rise * (lift[i] ?? 0);
    return q[2] ? [q[0], y, 1] : [q[0], y];
  }),
  // loose at the crown, they follow the head late and stand up at a surprise
  ...strands.map(({ root, pts }, i) => {
    const lean = (p.locks.top.a * 0.9 + p.locks.top.b * 0.4) * (1 - 0.2 * i) + 0.35 * p.rise * [-1, 0.5, 0.35][i];
    return pts.map((q): SP => {
      const to = add(root, turn(add([q[0], q[1]], mul(root, -1)), (lean * 180) / Math.PI));
      return q[2] ? [...to, 1] : to;
    });
  }),
];

// ---------------------------------------------------------------- the face

const BROW = trace([1165, 370], [1172, 470], [1176, 560], [1173, 650], [1165, 725], [1156, 800], [1164, 850], [1188, 884], [1219, 898], [1236, 925], [1231, 958]);
// From under the nose to under the chin, point for point alike so that they
// morph: shut; lips pushed out into a small spout; the jaw dropped, a wide
// opening cut into the face.
// prettier-ignore
const MOUTHS = {
  shut: trace([1223, 982], [1221, 1000], [1222, 1018], [1225, 1034], [1222, 1047], [1217, 1052], [1213, 1056], [1213, 1058], [1216, 1062], [1219, 1068], [1218, 1084], [1212, 1104], [1200, 1130], [1172, 1178], [1128, 1220], [1080, 1245], [1015, 1258]),
  hoo: trace([1224, 980], [1223, 1000], [1230, 1018], [1245, 1027], [1258, 1032], [1264, 1042], [1257, 1052], [1257, 1066], [1264, 1076], [1258, 1087], [1244, 1091], [1230, 1100], [1212, 1132], [1180, 1180], [1132, 1222], [1080, 1247], [1015, 1259]),
  haa: trace([1226, 972], [1231, 980], [1235, 989], [1230, 1000], [1207, 1004], [1156, 1012], [1110, 1037], [1096, 1070], [1112, 1106], [1152, 1128], [1186, 1135], [1201, 1147], [1197, 1172], [1170, 1222], [1126, 1264], [1076, 1290], [1010, 1300]),
};
const BACK = trace([930, 1256], [872, 1246], [846, 1276], [830, 1300], [500, 1310], [522, 1280], [545, 1200], [590, 1080], [560, 900], [700, 620], [900, 420]);
const EAR = trace([428, 930], [440, 860], [480, 814], [545, 796], [604, 811], [643, 850], [684, 908], [740, 960], [740, 1060], [640, 1078], [570, 1083], [505, 1062], [450, 1010]);
const FOLD = trace([500, 899], [522, 878], [548, 873], [580, 884], [604, 912], [616, 940], [612, 968], [602, 940], [586, 908], [562, 890], [538, 886]);
const BROW_HAIR = trace([952, 700], [974, 664], [1010, 636], [1048, 625], [1072, 631], [1078, 644], [1052, 642], [1020, 650], [988, 670], [960, 697]);
const SMILE = trace([1124, 1044], [1146, 1059], [1174, 1067], [1208, 1055], [1214, 1059], [1174, 1074], [1142, 1067], [1122, 1050]);

const profile = ({ hoo, haa }: Lips): P[] => [
  ...plain(BROW),
  ...MOUTHS.shut.map((p, i): P => add(mul([p[0], p[1]], 1 - hoo - haa), add(mul([MOUTHS.hoo[i][0], MOUTHS.hoo[i][1]], hoo), mul([MOUTHS.haa[i][0], MOUTHS.haa[i][1]], haa)))),
  ...plain(BACK),
];

// The rim runs out along the upper lip of the open mouth, where it would end in a
// drop under the nose: by point from the nose's tip on, how much of it is taken off.
const FADE = [0.1, 0.45, 0.75, 0.95, 1.05, 1.05, 1.05, 1.05, 0.4];
const NOSE = BROW.length - 2;
const rimProfile = (lips: Lips): P[] =>
  profile(lips).map((q, i) => add(q, mul([-poster.toward[0], poster.toward[1]], poster.rim * lips.haa * (FADE[i - NOSE] ?? 0))));

const EYE: P = [108, 7.5]; // its middle
// The eye as an oval that narrows to a line. Closed it lies level, or arches
// when happy; going from closed to happy it never opens in between.
const eyeOf = (open: number, joy: number) => {
  const lid = Math.min(1.12, open) * (1 - ss(clamp(2.6 * joy)));
  const wide = 1 - ss(clamp((lid - 0.12) / 0.4)); // 1: a line
  const [rx, ry] = [lerp(6.4 + 0.8 * clamp(open - 1), 11.5, wide), Math.max(18.5 * lid + 2.5 * clamp(open - 1), 2.1)];
  const bow = wide * lerp(-2.5, 8, ss(clamp(1.8 * joy - 0.4)));
  const oval = Array.from({ length: 20 }, (_, i) => (i / 20) * 2 * Math.PI).map((a): P => {
    const [x, y] = [rx * Math.cos(a), ry * Math.sin(a)];
    return add(EYE, [x, y + bow * (1 - (x / rx) ** 2) - wide * 4]);
  });
  // the lash at its back, from the top of the lid
  const lash = ([[-14.5, 3.5, 1], [-10.5, 11.5], [-5, 16.6], [0, 18.6], [4.4, 14], [2, 7], [-3.6, 11.5], [-8, 10], [-12.6, 3.5, 1]] as SP[]).map((q): SP => {
    const to = add(EYE, [q[0], q[1] - 18.5 + ry]);
    return q[2] ? [...to, 1] : to;
  });
  return { oval, lash: lid > 0.55 ? lash : null, light: ss(clamp((lid - 0.5) / 0.25)), ry };
};

// `X` lays a point of the head out in the world (child.tsx).
export const softHead = (p: Pose, lips: Lips, X: (q: P) => P): { hair: Coat[]; face: Coat[]; features: Coat[]; ear: Coat[] } => {
  const lay = (pts: SP[]): SP[] => pts.map((q): SP => (q[2] ? [...X([q[0], q[1]]), 1] : X([q[0], q[1]])));
  const soft = (pts: P[]) => flow(pts.map((q) => X(q)));
  const { eye, brow, joy } = p.face;
  const e = eyeOf(eye, joy);
  const up = 7 * (brow - 0.3);
  const shut = 1 - lips.hoo - lips.haa;
  return {
    hair: hairOf(SHORT, p).map((q) => ({ d: blob(lay(q)), fill: c.night })),
    face: [{ d: soft(profile(lips)), fill: c.skin, rim: true, rimOf: soft(rimProfile(lips)) }],
    features: [
      { d: soft(plain(BROW_HAIR).map(([x, y], i, all): P => [x, y + up + 0.6 * up * Math.sin((Math.PI * (x - all[0][0])) / 29)])), fill: c.night },
      ...(e.lash ? [{ d: blob(lay(e.lash)), fill: c.night }] : []),
      { d: soft(e.oval), fill: c.night, see: "eye" },
      ...(e.light > 0 ? [{ d: soft(Array.from({ length: 10 }, (_, i): P => add(EYE, [3.4 + 2.5 * e.light * Math.cos(i * 0.628), e.ry * 0.4 + 4.6 * e.light * Math.sin(i * 0.628)]))), fill: c.white }] : []),
      ...(shut > 0.6 ? [{ d: soft(plain(SMILE).map((q) => mixP(at(1214, 1057), q, ss(clamp((shut - 0.6) / 0.4))))), fill: c.skinLine }] : []),
    ],
    ear: [
      { d: soft(plain(EAR)), fill: c.skin },
      { d: soft(plain(FOLD)), fill: c.skinLine },
    ],
  };
};
