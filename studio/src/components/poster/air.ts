import { Action, ElementTimeline, lerp } from "../../storyboard/timeline";
import { Mouth, mouthOf, stopsAt } from "./breath";
import { palmEdge } from "./hands";
import { add, clamp, mul, P, ramp, rng, ss } from "./kit";
import { through } from "./motion";
import { opensAt } from "./shot";

// Two airs in counted grains: the room's, blue, and the breath's, orange. No
// grain ever changes its color or a color between the two exists: what the hand
// meets is the count (C3, C5, C11).
//
// One steady jet a mouth, in world units from the front of the lips, x toward
// the hand. The hand only cuts it sooner or later and changes nothing before
// itself, so 15 cm and 1 cm are the same breath (C7). The jet opens by itself
// (C4) and blue comes in over both its long sides, evenly along its length.
//
// The grains are moved step by step from the shot's first frame on, once, with
// seeded noise, so every render thread gets the same ones. Drawn, those of one
// breath sway together, neighbours alike, so that it moves as one soft body and
// not as powder; the sway changes no count.

export const CM = 9; // world units
const SPREAD = Math.tan((11.8 * Math.PI) / 180); // C4: the angle of any such jet
export type Jet = "hoo" | "haa";
type JetSpec = {
  w: number; // the opening
  core: number; // how far some of it is still unmixed: 2.5 openings (C7)
  u: number; // speed at the lips, per frame, slowed down for the eye...
  fade: number; // ...and the length over which it halves
  flux: number; // orange grains a frame
  taken: number; // blue grains taken in by 15 cm, for each orange one
  pull: number; // how fast they come in from the side
  hump: number; // 0..1 how much its own grains keep to the middle
  long: number; // how much a grain is drawn out along its way, per unit of speed
  inside: number; // how far behind the lips its grains set out
  size: [number, number, number]; // its own grains': at the lips, 6 cm further, at 15 cm, where the paint has to say what the count does
  sway: number; // how far the body as a whole rolls from side to side
  roll: [number, number]; // that roll's length and its period, both in frames of the breath
};
export const JETS: Record<Jet, JetSpec> = {
  hoo: { w: CM, core: 2.5 * CM, u: 7.6, fade: 400, flux: 3.7, taken: 3, pull: 3.4, hump: 0.25, long: 0.04, inside: 6, size: [0.72, 0.88, 0.74], sway: 1.6, roll: [7, 10] },
  haa: { w: 3.5 * CM, core: 9 * CM, u: 2.75, fade: 300, flux: 2.7, taken: 0.55, pull: 1.4, hump: 1, long: 0, inside: 30, size: [0.72, 0.92, 0.92], sway: 8, roll: [26, 38] },
};
export const halfAt = (j: JetSpec, x: number) => j.w / 2 + Math.max(0, x) * SPREAD;
const speedAt = (j: JetSpec, x: number) => j.u / (1 + Math.max(0, x) / j.fade);
export const ageAt = (j: JetSpec, x: number) => (x + Math.max(0, x) ** 2 / (2 * j.fade)) / j.u;
const wayAt = (j: JetSpec, age: number) => j.fade * (Math.sqrt(1 + (2 * j.u * Math.max(0, age)) / j.fade) - 1);
const coreHalf = (j: JetSpec, x: number) => (x < 0 ? 1 : Math.max(0, 1 - x / j.core)) * (j.w / 2);

// ---------------------------------------------------------------- the breaths of a shot

// A breath runs on its own clock, which the storyboard slows down: `clock` is
// its age at a frame, `stop` the frame it ends on.
type Breath = { jet: Jet; from: number; stop: number; clock: (t: number) => number };
const isJet = (m: Mouth): m is Jet => m !== "shut";
const RUSH: Record<Jet, number> = { hoo: 6, haa: 14 }; // frames to the hand, when no front is told
export const breathsOf = (el: ElementTimeline): Breath[] => {
  const { props: p, id } = el.spec;
  const list: (Omit<Breath, "clock"> & { keys: [number, number][] })[] = [];
  const mouth = mouthOf(p.mouth, id);
  if (p.blowing && isJet(mouth)) list.push({ jet: mouth, from: -1e4, stop: Infinity, keys: [[el.start - 1e3, 1e3]] });
  const reach = (a: Action, jet: Jet) => ageAt(JETS[jet], a.params.front * CM);
  for (const a of el.actions) {
    // none yet: check-render also draws a shot without the cue that starts one
    const last = list.at(-1);
    if (a.action === "stop" && last) last.stop = stopsAt(a);
    if (a.action === "advance" && last) last.keys.push([a.to, reach(a, last.jet)]);
    if (a.action === "blow") {
      const jet = mouthOf(a.params.mouth, id);
      if (!isJet(jet)) throw new Error(`BreathStage ${id}: can't blow with the mouth shut`);
      const told = a.params.front !== undefined;
      const age = told ? reach(a, jet) : ageAt(JETS[jet], p.hand * CM);
      // out at once with its word, then slowly on to where it is told to be
      const keys: [number, number][] = told ? [[a.from, 0], [a.from + 12, age * 0.36], [a.to, age]] : [[a.from, 0], [a.from + RUSH[jet], age]];
      list.push({ jet, from: a.from, stop: Infinity, keys });
    }
  }
  return list.map(({ keys, ...b }) => {
    const [t, age] = keys[keys.length - 1];
    const f = through([...keys, [t + 14, age + 14], [t + 40, age + 40]]);
    return { ...b, clock: (q) => (q >= t + 40 ? age + q - t : f(q)) };
  });
};

// ---------------------------------------------------------------- the hand in its way

// The palm as the air meets it: its edge (hands.tsx), leaning back from the mouth.
export const LEAN = 8; // degrees
const RAD = (LEAN * Math.PI) / 180;
const UP: P = [Math.sin(RAD), -Math.cos(RAD)]; // along the fingers
const IN: P = [Math.cos(RAD), Math.sin(RAD)]; // into the palm
const TIPS = 84; // the air lets go of the hand a little before the fingertips...
const WRIST = -50; // ...and before the cuff
// How far in front of the skin a point is, the hand's edge at `hx`.
const beforePalm = ([x, y]: P, hx: number) => palmEdge(y * IN[0] - (x - hx) * IN[1]) - ((x - hx) * IN[0] + y * IN[1]);
// None is ever drawn over the hand.
const offPalm = (p: P, hx: number, r: number): P => add(p, [Math.min(0, beforePalm(p, hx) - r), 0]);
const sizeOf = (j: JetSpec, x: number) => (x < 6 * CM ? lerp(j.size[0], j.size[1], ramp(x, 0, 6 * CM)) : lerp(j.size[1], j.size[2], ramp(x, 6 * CM, 14 * CM)));

// ---------------------------------------------------------------- the grains

export type Grain = {
  blue: boolean;
  at: P;
  v: P; // per frame
  s: number; // its size, 1 as a rule
  long: number; // drawn out along its way, 0: round
  near: number; // 0..1 how near the palm it is, on its way in or along it
};
export type AirView = { room: Grain[]; air: Grain[] };

type G = {
  blue: boolean;
  jet: JetSpec;
  b: number; // its breath
  x: number;
  y: number;
  vx: number;
  vy: number;
  across: number; // its place across the jet, -1..1, once inside
  goal: number; // where across it is going
  inside: boolean;
  off: number; // how far in front of the skin it runs along
  way: number; // along the palm: +1 up, -1 down, 0 not there yet
  grown: number;
  gone: number; // 0..1
  stays: number; // how far along the palm it is still seen
  size: number;
  sway: number;
};
const BAND = 42; // how far off the jet's edge the room's grains are taken along
const ROOM = { x: [-300, 420], y: [-330, 260], apart: 19 } as const;
const R = 3;

// Evenly spread without a grid showing: each grain keeps its distance.
const spread = (): P[] => {
  const r = rng(11);
  const out: P[] = [];
  const [w, h] = [ROOM.x[1] - ROOM.x[0], ROOM.y[1] - ROOM.y[0]];
  for (let i = 0; i < 16000; i++) {
    const p: P = [ROOM.x[0] + r() * w, ROOM.y[0] + r() * h];
    if (out.every((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > ROOM.apart ** 2)) out.push(p);
  }
  return out;
};
// Even steps instead of dice, so that no stretch of the jet runs empty.
const even = (step: number) => {
  let q = 0.5;
  return () => (q = (q + step) % 1);
};

// The hand's distance (world) and how hard the blue is drawn in, by frame.
type Told = { hand: (f: number) => number; drawn: (f: number) => number; wind: (f: number) => number };

// The body of a breath as it rolls: slow waves that run along it a little slower
// than it goes itself, side to side in the middle and turning over at the edges.
// None at the lips, none where it lands, and it dies away outside.
const swayed = (g: G, clock: number, hx: number): P => {
  const { sway, roll } = g.jet;
  const half = halfAt(g.jet, g.x);
  const free = ramp(g.x, 6, 60) * ramp(hx - g.x, 34, 74) * Math.exp(-Math.max(0, Math.abs(g.y) - half) / 12);
  const e = clamp(g.y / half, -1, 1);
  const a = 6.283 * (ageAt(g.jet, g.x) / roll[0] - clock / roll[1]);
  return [0.8 * sway * free * e * Math.cos(a), sway * free * (0.62 * Math.sin(a) + 0.5 * e * Math.sin(a * 0.62 + 1.3))];
};

export const solveAir = (el: ElementTimeline, from: number, frames: number, told: Told, since = from - 90): AirView[] => {
  const breaths = breathsOf(el);
  const roomOn = el.spec.props.room !== false;
  const dice = rng(29);
  const sized = () => 0.76 + 0.44 * dice();
  const own = () => ({ off: 3.5 * dice() ** 2, stays: 9 + 46 * dice() ** 1.6, size: sized(), sway: dice() * 6.28 });
  const [evenV, evenX, evenB] = [even(0.6180339887), even(0.7548776662), even(0.569840291)]; // unlike, or where a grain comes in would settle where it goes
  // none in an open mouth or standing in a breath as it comes out
  const homes = roomOn ? spread().filter(([x, y]) => x < -45 || x > 16 || Math.abs(y) > 24).map((p) => ({ p, there: 1, wait: 0, turn: dice() * 6.28, size: sized() })) : [];
  let grains: G[] = [];
  const owed = breaths.map(() => [0, 0]);
  const reachOf = (b: Breath, f: number): [number, number] | null => {
    if (f < b.from) return null;
    const j = JETS[b.jet];
    return [f > b.stop ? wayAt(j, b.clock(f) - b.clock(b.stop)) : 0, wayAt(j, b.clock(f))];
  };

  const step = (f: number, dt: number) => {
    const hx = told.hand(f);
    const drawn = told.drawn(f);
    breaths.forEach((b, i) => {
      if (f < b.from) return;
      const j = JETS[b.jet];
      const dc = b.clock(f) - b.clock(f - dt);
      const [tail, front] = reachOf(b, f)!;
      const base = { jet: j, b: i, vx: 0, vy: 0, way: 0, gone: 0 };
      if (f <= b.stop) {
        const blown = (x: number) => {
          const across = 2 * evenV() - 1;
          // a hump about the middle: orange stays densest there
          const goal = clamp(((dice() + dice()) - 1) * 1.1, -1, 1) * j.hump + across * (1 - j.hump);
          grains.push({ ...base, ...own(), blue: false, x, y: across * j.w * 0.42, across: across * 0.84, goal, inside: true, grown: 1 });
        };
        // the mouth is full of it as it opens
        if (f - dt < b.from) for (let x = 0; x > -j.inside; x -= j.u / j.flux) blown(x);
        owed[i][0] += j.flux * dc;
        for (; owed[i][0] >= 1; owed[i][0]--) blown(-j.inside + j.u * dc * dice());
      } else for (const g of grains) if (g.b === i && !g.blue && g.x < 0) g.gone = 1; // the lips are shut
      // the room's air it takes along, over its whole length in front of the hand
      const [x0, x1] = [Math.max(16, tail), Math.min(hx - 6, front)];
      if (x1 > x0 && roomOn) {
        const per = (j.flux * j.taken) / (15 * CM - 14); // blue a unit of length
        owed[i][1] += per * (x1 - x0) * dc * (1 + 0.35 * drawn);
        for (; owed[i][1] >= 1; owed[i][1]--) {
          const x = x0 + (x1 - x0) * evenX();
          const side = dice() < 0.5 ? -1 : 1;
          const q = evenB();
          grains.push({
            ...base, blue: true, x: x - 10, y: side * (halfAt(j, x) + BAND * (0.3 + 0.65 * dice()) * (1 + 0.5 * drawn)), across: side, inside: false,
            goal: b.jet === "haa" ? side * q ** 1.5 : (2 * q - 1) * 0.8, ...own(), grown: 0,
          });
        }
      }
      for (const g of grains) if (g.b === i) move(g, f, dt, dc, hx, tail, drawn);
    });
    grains = grains.filter((g) => g.gone < 1);

    // The room's own grains: those the jet comes by go along with it, and once it
    // is past, others are there again.
    for (const h of homes) {
      const [x, y] = h.p;
      let i = -1;
      breaths.forEach((b, k) => {
        const r = reachOf(b, f);
        // not all as the front comes by, or it would push a wall of them ahead
        if (r && x > Math.max(2, r[0]) && beforePalm(h.p, hx) > 3 && x < r[1] - 5 * h.turn && Math.abs(y) - halfAt(JETS[b.jet], x) < BAND * 0.8) i = k;
      });
      const inHand = Math.abs(y) < 120 && x > hx - 8 && breaths.some((b) => f >= b.from && f <= b.stop + 30);
      if (i >= 0 && h.there > 0) {
        const j = JETS[breaths[i].jet];
        const side = Math.sign(y) || 1;
        const q = evenB();
        grains.push({
          blue: true, jet: j, b: i, x, y, vx: 0, vy: 0, across: side, inside: false, ...own(), grown: h.there, gone: 0, way: 0, size: h.size,
          goal: breaths[i].jet === "haa" ? side * q ** 1.5 : (2 * q - 1) * 0.8,
        });
      }
      if (i >= 0) [h.there, h.wait] = [0, 5 * dice()];
      else if (inHand && h.there < 1) h.wait = Math.max(h.wait, 6);
      else if (h.wait > 0) h.wait -= dt;
      else h.there = Math.min(1, h.there + dt / 9);
    }
  };

  const move = (g: G, f: number, dt: number, dc: number, hx: number, tail: number, drawn: number) => {
    const j = g.jet;
    const half = halfAt(j, g.x);
    const u = speedAt(j, g.x);
    g.grown = Math.min(1, g.grown + dc / 9);
    let [vx, vy] = [0, 0]; // per unit of the breath's clock
    if (!g.inside && g.way === 0) {
      const d = Math.abs(g.y) - half;
      if (g.x < tail - 4) {
        // the breath has gone by: it stays in the room, and one of the room's takes its place
        g.gone += dt / 16;
        [g.vx, g.vy] = [g.vx * 0.8, g.vy * 0.8];
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        return;
      }
      vy = -Math.sign(g.y) * j.pull * (0.55 + 0.75 * Math.exp(-Math.max(0, d) / 16)) * (1 + 0.6 * drawn);
      vx = u * 0.75 * Math.exp(-Math.max(0, d) / 11);
      if (d < 0.5) {
        g.inside = true;
        g.across = clamp(g.y / half, -1.05, 1.05);
      }
    }
    if (g.inside && g.way === 0) {
      vx = u;
      // across the jet, by the same share for the same share of its way
      const to = g.across + (g.goal - g.across) * (1 - Math.exp((-(g.blue ? 4 : 2.1) * u * dc) / (Math.max(0, g.x) + 14)));
      const wob = 0.03 * Math.sin(g.x / 13 + g.sway);
      const wobTo = 0.03 * Math.sin((g.x + u * dc) / 13 + g.sway);
      let y1 = (to + wobTo - (g.across + wob)) * half + g.y + ((to * u * dc) * SPREAD);
      // none of the room's air in what is still all breath
      const solid = coreHalf(j, g.x + u * dc) + R / 2;
      if (g.blue && g.x < j.core && Math.abs(y1) < solid) y1 = Math.sign(g.y || 1) * Math.min(solid, Math.abs(y1) + 2);
      g.across = to;
      vy = dc > 0 ? (y1 - g.y) / dc : 0;
    }
    // At the palm it slows, turns, and runs off along the skin.
    const rel: P = [hx - g.x, -g.y];
    const deep = Math.min(13, hx * 0.5 + 3);
    const q = -(rel[0] * UP[0] + rel[1] * UP[1]);
    const s = beforePalm([g.x, g.y], hx) - R * g.size - g.off;
    if (s < deep && (g.inside || g.way !== 0)) {
      if (g.way === 0) {
        g.way = q + 5 + 16 * (dice() - 0.5) > 0 ? 1 : -1; // more of it up: the hand leans back
        if (g.way < 0) g.stays *= 0.6;
      }
      const k = clamp(s / deep);
      const off = Math.min(1.4 * u, 7) * (1 + 0.35 * told.wind(f)) * (1 - k) * (0.5 + 0.5 * Math.min(1, Math.abs(q) / 34));
      const inward = s > 0 ? Math.min(u * Math.max(k, 0.2), s) : 0; // it lands, not ever more slowly
      const v = add(mul(IN, inward), mul(UP, g.way * off));
      const keep = 0.5 * k; // of the way it came with
      [vx, vy] = [v[0], v[1] + vy * keep];
      // it thins out on its way, or the palm would fill up; seen further in the wind, and close up, where little lands
      g.gone += (off * dc) / (q > TIPS || q < WRIST ? 26 : g.stays * (1 + 1.2 * told.wind(f)) * (1 + 0.4 * ramp(hx, 60, 12)));
    }
    g.x += vx * dc;
    g.y += vy * dc;
    // Shown smoothed: the way a grain is drawn out never snaps round.
    const show = Math.min(1, 0.4 * dt * 2);
    g.vx += ((vx * dc) / dt - g.vx) * show;
    g.vy += ((vy * dc) / dt - g.vy) * show;
  };

  const SUB = 2;
  const run = (f: number) => {
    for (let k = SUB - 1; k >= 0; k--) step(f - k / SUB, 1 / SUB);
  };
  // A shot that opens on a breath opens on one that has long been going, since `since`.
  if (breaths.some((b) => b.from < from)) for (let f = since; f < from; f++) run(f);
  const views: AirView[] = [];
  for (let f = from; f < from + frames; f++) {
    run(f);
    const hx = told.hand(f);
    // With the hand so near that none of it gets into the breath, the room's air
    // still bends toward it, and stops short.
    const late = 26 * told.drawn(f) * ramp(hx, 60, 12);
    const bent = ([x, y]: P): P => {
      const [dx, dy] = [hx / 2 - x, -y];
      const d = Math.hypot(dx, dy);
      const k = Math.max(0, Math.min(late * Math.exp(-d / 90), d - 34)) / d;
      return [x + dx * k, y + dy * k];
    };
    views.push({
      room: homes.filter((h) => h.there > 0.02).map((h) => ({
        blue: true, v: [0, 0], s: ss(h.there) * h.size, long: 0, near: 0,
        at: bent([h.p[0] + 1.4 * Math.sin(f / 37 + h.turn), h.p[1] + 1.4 * Math.cos(f / 43 + h.turn * 2)]),
      })),
      air: grains.map((g) => ({
        blue: g.blue, at: offPalm(add([g.x, g.y], swayed(g, breaths[g.b].clock(f), hx)), hx, R * g.size), v: [g.vx, g.vy],
        s: g.size * ss(g.grown) * (1 - ss(g.gone)) * (g.blue ? lerp(0.82, 1, ss(ramp(Math.abs(g.y) - halfAt(g.jet, g.x), 0, 24))) : sizeOf(g.jet, g.x)),
        long: g.jet.long + (g.way ? 0.07 * told.wind(f) : 0),
        near: g.inside || g.way ? clamp((g.x - hx + 46) / 14) : 0,
      })),
    });
  }
  return views;
};

// The end of a short that loops: the breath its first frame opens on, counted
// back from there, so that the last frame shows the same grains. Null until the
// colors go for good.
const ends = new WeakMap<ElementTimeline, AirView[]>();
// `hand`: where it stands by then, whichever frame is asked for first.
export const endAt = (el: ElementTimeline, frame: number, hand: number): AirView | null => {
  const last = el.actions.filter((a) => a.action === "setColor").at(-1);
  if (!el.spec.props.loops || !last || last.params.to > 0 || frame < last.from) return null;
  const from = last.from - (el.end - 1);
  let all = ends.get(el);
  if (!all) {
    const mouth = el.actions.filter((a) => a.action === "blow").at(-1)?.params.mouth;
    const first = { ...el, start: 0, actions: [], spec: { ...el.spec, visibleAtStart: true, props: { ...el.spec.props, mouth, blowing: true } } };
    all = solveAir(first, from, 1 - from, { hand: () => hand, drawn: () => 0, wind: () => 0 }, -90);
    ends.set(el, all);
  }
  return all[clamp(frame - last.from, 0, all.length - 1)];
};

export const LONGEST = 1200; // frames: a shot without an exit has no end of its own
const solved = new WeakMap<ElementTimeline, AirView[]>();
export const airAt = (el: ElementTimeline, frame: number, told: Told): AirView => {
  const from = opensAt(el, Infinity)!;
  let all = solved.get(el);
  if (!all) {
    all = solveAir(el, from, Math.min(el.end - from, LONGEST), told);
    solved.set(el, all);
  }
  return all[clamp(frame - from, 0, all.length - 1)];
};
