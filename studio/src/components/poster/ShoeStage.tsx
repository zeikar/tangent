import React from "react";
import { Action, bump, ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Beads, FILM, WetLine, WetPatch } from "./damp";
import { Figure } from "./figure";
import { add, along, clamp, mixP, P, pop, ramp, ss, tube } from "./kit";
import { Cam, Light, LightCut, lightOf, LightSpec, mixCam, View } from "./light";
import { Wall } from "./set";
import { shoePieces } from "./shoe";
import { inTurn, opensAt, play } from "./shot";
import { Grain, Sign } from "./signs";

// The shoe over the rug, close: what stands on each of six places on the rug
// and right above them in the sole, and how it crosses. Spec: storyboard.json
// → components → ShoeStage.

const { color: c } = poster;
const SHOE_AT: P = [226, 1010]; // the sole's bottom under the heel, standing
const SCALE = 1.02;
const HORIZON = 930;
const RUG_Y = 1094; // the row of places on the rug
const SOLE_Y = 50; // ...and in the sole, over its bottom
const GRAIN_R = 24;
const LIGHT: LightSpec = { disc: [[640, 560], 600, 700, 16] };

// What stands on a place: '.' a plain grain, 'o' the ring one left, '+', '-',
// '_' nothing.
type Token = "." | "o" | "+" | "-" | "_";
export type Place = { x: number; rug: Token; sole: Token; rugS: number; soleS: number };
// A charge between its two places.
type Flyer = { at: P; kind: "." | "-"; stretch: number };

export type ShoeView = {
  cam: Cam;
  light: Light;
  lift: number;
  dx: number;
  press: number; // 0..1, pressed flat onto the rug
  places: Place[];
  flyers: Flyer[];
  signR: number;
  wet: number;
};

const FLY = 10; // frames a crossing grain is in the air
const BACK = 15;
const sec = (frames: number) => frames / VIDEO.fps;

export const shoeAt = (el: ElementTimeline, frame: number): ShoeView | null => {
  if (opensAt(el, frame) === null) return null;
  const p = el.spec.props;
  let cam = p.cam as Cam;
  let lift = p.lift as number;
  let dx = 0;
  let press = 0;
  let down = -Infinity; // the frame the shoe last lands on
  let wet = (p.wet as number | undefined) ?? 0;
  const places: Place[] = (p.seats as number[]).map((x, i) => ({ x, rug: p.rug[i], sole: p.sole[i], rugS: 1, soleS: 1 }));
  const flyers: Flyer[] = [];
  const rugAt = (i: number): P => [places[i].x, RUG_Y];
  // The shoe's height and shift are settled before what rides on it.
  play(el, frame, {
    setFoot: (a) => {
      lift = lerp(lift, a.params.lift, phase(a, frame));
      if (a.params.lift === 0) down = a.to;
      if (a.params.lift === 0) press = Math.max(press, ramp(frame, a.to - 1, a.to + 2) * (1 - ss(ramp(frame, a.to + 2, a.to + 9))));
    },
    // A slide told while the shoe is still coming down starts as it lands: it rubs.
    slide: (a) => void (dx = lerp(dx, a.params.dx, phase({ ...a, from: Math.max(a.from, Math.min(down, a.to)) }, frame))),
    camera: (a) => void (cam = mixCam(cam, a.params as Cam, phase(a, frame))),
    wet: (a) => void (wet = lerp(wet, a.params.on ? 1 : 0, phase(a, frame))),
    ...Object.fromEntries(["cross", "goBack", "tryBack", "pulse", "sign", "leak"].map((k) => [k, () => {}])),
  });
  const soleAt = (i: number): P => [places[i].x + dx, SHOE_AT[1] - lift - SOLE_Y];

  play(el, frame, {
    ...Object.fromEntries(["setFoot", "slide", "camera", "wet"].map((k) => [k, () => {}])),
    // One after another from heel to toe, a grain jumps straight up into the
    // sole and leaves a ring. `signed`: it lands as - and its ring turns +, on
    // the same frame.
    cross: (a) => {
      const seats = a.params.seats as number[];
      seats.forEach((i, n) => {
        const u = inTurn(a, frame, n, seats.length, FLY);
        if (u <= 0) return;
        const landed = sec(frame - landsAt(a, n, seats.length, FLY));
        places[i].rug = "o";
        if (u < 1) {
          flyers.push({ at: mixP(rugAt(i), soleAt(i), ss(u)), kind: ".", stretch: Math.sin(Math.PI * u) });
          return;
        }
        places[i].sole = a.params.signed ? "-" : ".";
        places[i].soleS = land(landed);
        if (a.params.signed) {
          places[i].rug = "+";
          places[i].rugS = land(landed);
        }
      });
    },
    // Out of the sole and straight down across the gap into the ring.
    goBack: (a) => {
      for (const i of a.params.seats as number[]) {
        const u = ramp(frame, a.from, a.from + BACK);
        places[i].sole = "_";
        if (u < 1) flyers.push({ at: mixP(soleAt(i), rugAt(i), u * u * (1.6 - 0.6 * u)), kind: ".", stretch: 0.8 * Math.sin(Math.PI * u) });
        else {
          places[i].rug = ".";
          places[i].rugS = land(sec(frame - a.from - BACK));
        }
      }
    },
    // Halfway out toward its ring, too far away now; it hangs and snaps back.
    tryBack: (a) => {
      for (const i of a.params.seats as number[]) {
        const n = frame - a.from;
        const out = n < 9 ? ss(n / 9) : n < 13 ? 1 : 1 - ss(ramp(n, 13, 17));
        if (n >= 17) {
          places[i].soleS = land(sec(n - 17));
          continue;
        }
        places[i].sole = "_";
        flyers.push({ at: add(soleAt(i), [0, (SOLE_Y + 14) * out]), kind: ".", stretch: 0.9 * out });
      }
    },
    // The sign of a side comes on, left to right.
    sign: (a) => {
      const on = a.params.side === "rug" ? places.filter((q) => q.rug === "o") : places.filter((q) => q.sole === ".");
      on.forEach((q, n) => {
        const at = sec(frame - a.from - 3 * n);
        if (at < 0) return;
        if (a.params.side === "rug") [q.rug, q.rugS] = ["+", 0.35 + 0.65 * pop(at + 0.02)];
        else [q.sole, q.soleS] = ["-", 0.35 + 0.65 * pop(at + 0.02)];
      });
    },
    // seats: whatever stands there swells, the sole's before the rug's;
    // pairs: a + with the - right above it.
    pulse: (a) => {
      const ids = (a.params.pairs ?? a.params.seats) as number[];
      ids.forEach((i, n) => {
        const d = Math.max(8, (a.to - a.from) * 0.5);
        const from = a.from + ((a.to - a.from) * 0.9 * n) / Math.max(1, ids.length);
        const k = 1 + 0.26 * bump({ ...a, from, to: from + d }, frame);
        const inSole = places[i].sole !== "_";
        if (inSole) places[i].soleS *= k;
        if (!inSole || a.params.pairs) places[i].rugS *= k;
      });
    },
    // Down the wet film: out to the nearest end of the sole and round it, onto
    // its own +, where both become one plain grain. `stay` sets out last and is
    // still on the shoe when the film dries, so it goes back.
    leak: (a) => {
      const span = a.to - a.from;
      const path = (i: number): P[] => {
        const end = places[i].x + dx < SHOE_AT[0] + 300 ? "heel" : "toe";
        const [ex, sg] = end === "heel" ? [FILM.heel[0] + 6, -1] : [FILM.toe[0] - 14, 1];
        const x = SHOE_AT[0] + ex * SCALE;
        const y = SHOE_AT[1] - lift;
        return [soleAt(i), [x - sg * 40, y - 52], [x, y - 14], [x - sg * 6, y + 34], rugAt(i)];
      };
      (a.params.seats as number[]).forEach((i, n) => {
        const from = a.from + span * 0.26 * n;
        const u = ramp(frame, from, from + span * 0.68);
        if (u <= 0) return;
        places[i].sole = "_";
        if (u < 1) flyers.push({ at: along(path(i), ss(u)), kind: "-", stretch: 0 });
        else {
          places[i].rug = ".";
          places[i].rugS = land(sec(frame - from - span * 0.68));
        }
      });
      const s = a.params.stay as number;
      const out = 0.62 * ss(ramp(frame, a.from + span * 0.55, a.to)) * (1 - ss(ramp(frame, a.to, a.to + 13)));
      if (out > 0) {
        places[s].sole = "_";
        flyers.push({ at: along(path(s).slice(0, 2), out), kind: "-", stretch: 0 });
      }
    },
  });
  return {
    cam,
    light: lightOf(p.light ?? LIGHT),
    lift,
    dx,
    press: clamp(press),
    places,
    flyers,
    signR: p.signR,
    wet,
  };
};
// The frame part n of a `cross` lands on (inTurn's own schedule).
const landsAt = (a: Action, n: number, of: number, dur: number) => {
  let f = a.from;
  while (inTurn(a, f, n, of, dur) < 1) f++;
  return f;
};
// A small overshoot on landing, `t` seconds after it.
const land = (t: number) => 1 + 0.28 * Math.exp(-9 * t) * Math.cos(16 * t);

export const ShoeStage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = shoeAt(el, scene.frame);
  return v ? <ShoePicture {...v} /> : null;
};

const ShoePicture: React.FC<ShoeView> = ({ cam, light, lift, dx, press, places, flyers, signR, wet }) => {
  const at: P = [SHOE_AT[0] + dx, SHOE_AT[1] - lift];
  const q = (x: number, y: number): P => [at[0] + x * SCALE, at[1] + y * SCALE];
  const shoe = shoePieces(at, 0, SCALE).map((p) => ({ ...p, see: "shoe" }));
  const leg = tube([q(-560, -1850), q(-250, -1250), q(-20, -800), q(142, -290)], [240, 205, 176, 132], true);
  // The shadow falls away from the light. Standing, it runs right up under the
  // sole; the moment the shoe lifts it lets go of it and slips off.
  const sx = dx - 0.16 * lift;
  const top = lerp(SHOE_AT[1] - 14, 1050, ss(ramp(lift, 0, 34)));
  const shadow = `M${256 + sx} ${top}H${766 + sx}C${880 + sx} ${top} ${880 + sx} 1138 ${756 + sx} 1138H${236 + sx}C${150 + sx} 1138 ${160 + sx} ${top} ${256 + sx} ${top}Z`;
  const give = 14 * press; // the rug gives under it
  const flat = `translate(${at[0] + 300} ${at[1] + give}) scale(${1 + 0.06 * press} ${1 - 0.1 * press}) translate(${-at[0] - 300} ${-at[1]})`;
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      <rect width={VIDEO.width} height={VIDEO.height} fill={c.night} />
      <View cam={cam}>
        <LightCut
          light={light}
          dark={
            <>
              <Wall lit={false} horizon={HORIZON} />
              {wet > 0 ? <rect x={-400} y={-400} width={1900} height={2700} fill={c.water} opacity={poster.damp * wet} /> : null}
            </>
          }
        >
          <Wall lit horizon={HORIZON} />
          <path d={shadow} fill={c.rugShade} transform={`translate(0 ${give})`} />
          <WetPatch at={SHOE_AT} s={SCALE} y1={1160} wet={wet} />
        </LightCut>
        <WetLine at={at} s={SCALE} wet={wet} />
        <g transform={flat}>
          <Figure
            pieces={[...shoe, { d: leg, fill: c.denim }]}
            rim={poster.closeRim}
            line={poster.closeLine}
            outline
          />
        </g>
        <Beads at={at} s={SCALE} wet={wet} />
        {places.map((s, i) => (
          <React.Fragment key={i}>
            <Standing token={s.rug} at={[s.x, RUG_Y + give]} r={signR} s={s.rugS} floor />
            <Standing token={s.sole} at={[s.x + dx, at[1] - SOLE_Y + give]} r={signR} s={s.soleS} />
          </React.Fragment>
        ))}
        {flyers.map((f, i) =>
          f.kind === "-" ? <Sign key={i} at={f.at} r={signR} sign="-" /> : <Grain key={i} at={f.at} r={GRAIN_R} stretch={f.stretch} />,
        )}
      </View>
    </svg>
  );
};

const Standing: React.FC<{ token: Token; at: P; r: number; s: number; floor?: boolean }> = ({ token, at, r, s, floor }) =>
  token === "_" ? null : token === "+" || token === "-" ? (
    <Sign at={at} r={r} sign={token} s={s} flat={floor ? 0.9 : 1} />
  ) : (
    <Grain at={at} r={GRAIN_R} hollow={token === "o"} s={s} />
  );
