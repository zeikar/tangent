import React from "react";
import { bump, ElementTimeline, lerp, phase, Scene } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { Beads, FILM, WetLine, WetPatch } from "./damp";
import { Figure } from "./figure";
import { add, along, blob, mixP, mul, P, pop, ramp, SP, ss, tube, turn, unit } from "./kit";
import { Cam, Light, LightCut, lightOf, LightSpec, mixCam, View } from "./light";
import { Wall } from "./set";
import { shoePieces } from "./shoe";
import { carriedOn, inTurn, landsAt, opensAt, play, settle } from "./shot";
import { Grain, Sign } from "./signs";
import { heelAt, inSole, SCALE, SHOE_AT, Tread, treadAt } from "./tread";

// The shoe over the rug, close: what stands on each of six places on the rug
// and right above them in the sole, and how it crosses. Spec: storyboard.json
// → components → ShoeStage.

const { color: c } = poster;
const HORIZON = 930;
const RUG_Y = 1094; // the row of places on the rug
const SOLE_Y = 50; // ...and in the sole, over its bottom
const GRAIN_R = 24;
const LIGHT: LightSpec = { disc: [[640, 560], 600, 700, 16] };

// What stands on a place: '.' a plain grain, 'o' the ring one left, '+', '-',
// '_' nothing.
type Token = "." | "o" | "+" | "-" | "_";
// `rugY`, `soleY`: how far up past its place a charge that just landed still is.
export type Place = { x: number; rug: Token; sole: Token; rugS: number; soleS: number; rugY: number; soleY: number };
// A charge between its two places.
type Flyer = { at: P; kind: "." | "-"; stretch: number };

export type ShoeView = Tread & {
  cam: Cam;
  light: Light;
  places: Place[];
  flyers: Flyer[];
  signR: number;
  wet: number;
};

const FLY = 10; // frames a crossing grain is in the air
const BACK = 15;
const sec = (frames: number) => frames / VIDEO.fps;
const landed = (frames: number, r: number) => ({ s: settle(frames).s, y: 2 * r * settle(frames, 0.8).past });

export const shoeAt = (el: ElementTimeline, frame: number): ShoeView | null => {
  if (opensAt(el, frame) === null) return null;
  const p = el.spec.props;
  let cam = p.cam as Cam;
  const tread = treadAt(el, frame);
  let wet = (p.wet as number | undefined) ?? 0;
  const places: Place[] = (p.seats as number[]).map((x, i) => ({ x, rug: p.rug[i], sole: p.sole[i], rugS: 1, soleS: 1, rugY: 0, soleY: 0 }));
  const flyers: Flyer[] = [];
  const rugAt = (i: number): P => [places[i].x, RUG_Y];
  const soleAt = (i: number): P => add(inSole(tread, places[i].x, SOLE_Y), tread.ride);
  const land = (i: number, side: "rug" | "sole", frames: number) => {
    const { s, y } = landed(frames, GRAIN_R);
    if (side === "rug") [places[i].rugS, places[i].rugY] = [s, -y];
    else [places[i].soleS, places[i].soleY] = [s, y];
  };
  play(el, frame, {
    setFoot: () => {},
    slide: () => {},
    camera: (a) => void (cam = mixCam(cam, a.params as Cam, phase(a, frame))),
    wet: (a) => void (wet = lerp(wet, a.params.on ? 1 : 0, phase(a, frame))),
    // One after another from heel to toe, a grain jumps straight up into the
    // sole and leaves a ring. `signed`: it lands as - and its ring turns +, on
    // the same frame.
    cross: (a) => {
      const seats = a.params.seats as number[];
      seats.forEach((i, n) => {
        const u = inTurn(a, frame, n, seats.length, FLY);
        if (u <= 0) return;
        places[i].rug = "o";
        if (u < 1) {
          // it sets out slowly and is still going when it lands
          flyers.push({ at: mixP(rugAt(i), soleAt(i), u * u * (2 - u)), kind: ".", stretch: Math.sin(Math.PI * u ** 1.3) });
          return;
        }
        places[i].sole = a.params.signed ? "-" : ".";
        const since = frame - landsAt(a, n, seats.length, FLY);
        land(i, "sole", since);
        if (a.params.signed) {
          places[i].rug = "+";
          places[i].rugS = landed(since, GRAIN_R).s;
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
          land(i, "rug", frame - a.from - BACK);
        }
      }
    },
    // Halfway out toward its ring, too far away now; it hangs and snaps back.
    tryBack: (a) => {
      for (const i of a.params.seats as number[]) {
        const n = frame - a.from;
        const out = n < 9 ? ss(n / 9) : n < 13 ? 1 : 1 - ss(ramp(n, 13, 17));
        if (n >= 17) {
          land(i, "sole", n - 17);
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
        const above = places[i].sole !== "_";
        if (above) places[i].soleS *= k;
        if (!above || a.params.pairs) places[i].rugS *= k;
      });
    },
    // Down the wet film: out to the nearest end of the sole and round it, onto
    // its own +, where both become one plain grain. `stay` sets out last and is
    // still on the shoe when the film dries, so it goes back.
    leak: (a) => {
      const span = a.to - a.from;
      const path = (i: number): P[] => {
        const end = places[i].x + tread.dx < SHOE_AT[0] + 300 ? "heel" : "toe";
        const [ex, sg] = end === "heel" ? [FILM.heel[0] + 6, -1] : [FILM.toe[0] - 14, 1];
        const [x, y] = [SHOE_AT[0] + ex * SCALE, SHOE_AT[1] - tread.lift];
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
          land(i, "rug", frame - from - span * 0.68);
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
    ...tread,
    cam: carriedOn(cam, el, frame),
    light: lightOf(p.light ?? LIGHT),
    places,
    flyers,
    signR: p.signR,
    wet,
  };
};

// The trouser leg, a soft tube to the shoe: its knee and its end come after the
// shoe in their own time, it widens as the shoe is pressed down, and its end is
// round, not cut.
const trouserLeg = (at: P, { hem, knee, press }: Tread) => {
  const q = (x: number, y: number): P => [at[0] + x * SCALE, at[1] + y * SCALE];
  const [k, e] = [add(q(-20, -800), knee), add(q(142, -292), hem)];
  const wide = 134 + 7 * press + 0.5 * hem[1];
  const down = unit(add(e, mul(k, -1)));
  const deg = (Math.atan2(down[1], down[0]) * 180) / Math.PI;
  const round = Array.from({ length: 16 }, (_, i): SP => {
    const a = (i / 8) * Math.PI;
    return add(e, turn([15 * Math.cos(a), (wide - 1) * Math.sin(a)], deg)) as SP;
  });
  return tube([q(-560, -1850), add(q(-250, -1250), mul(knee, 0.7)), k, e], [240, 205, 176, wide], true) + blob(round);
};

export const ShoeStage: React.FC<{ el: ElementTimeline; scene: Scene }> = ({ el, scene }) => {
  const v = shoeAt(el, scene.frame);
  return v ? <ShoePicture {...v} /> : null;
};

const ShoePicture: React.FC<ShoeView> = ({ cam, light, places, flyers, signR, wet, ...tread }) => {
  const { lift, dx, press, deg, toe, ride } = tread;
  const at = heelAt(tread);
  const shoe = shoePieces(at, deg, SCALE, toe).map((p) => ({ ...p, see: "shoe" }));
  const leg = trouserLeg([SHOE_AT[0] + dx, SHOE_AT[1] - lift + (at[1] - SHOE_AT[1] + lift) * 0.8], tread);
  // The shadow falls away from the light. Standing, it runs right up under the
  // sole; the moment the shoe lifts it lets go of it and slips off.
  const sx = dx - 0.16 * lift;
  const top = lerp(SHOE_AT[1] - 14, 1050, ss(ramp(lift, 0, 34)));
  const shadow = `M${256 + sx} ${top}H${766 + sx}C${880 + sx} ${top} ${880 + sx} 1138 ${756 + sx} 1138H${236 + sx}C${150 + sx} 1138 ${160 + sx} ${top} ${256 + sx} ${top}Z`;
  const give = 14 * Math.max(0, press); // the rug gives under it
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
            <Standing token={s.rug} at={[s.x, RUG_Y + give - s.rugY]} r={signR} s={s.rugS} floor />
            <Standing token={s.sole} at={add(add(inSole(tread, s.x, SOLE_Y), ride), [0, give - s.soleY])} r={signR} s={s.soleS} />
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
