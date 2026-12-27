import { ElementTimeline, lerp, phase, rawProgress } from "../../storyboard/timeline";
import { add, P, turn } from "./kit";
import { hill, make, mapT, read, size, smooth01, soft, spring, Track } from "./motion";
import { opensAt } from "./shot";
import { BALL } from "./shoe";

// How the close-up's shoe moves: its weight coming down and going up, the
// trouser leg after it. Worked out once for the whole shot. When it lands, when
// it leaves the rug and where it is by the end of a cue are the storyboard's;
// what happens in between is the shoe's own.

export const SHOE_AT: P = [226, 1010]; // the sole's bottom under the heel, standing
export const SCALE = 1.02;

type Moves = {
  opens: number;
  lift: Track; // its lowest point over the rug
  dx: Track;
  deg: Track; // turned: over 0 the heel is up, under 0 the toes are
  toe: Track; // the toes bent up against that, flat on the rug
  press: Track; // 1 pressed flat, under 0 springing back
  hem: [Track, Track]; // the trouser leg's end and its knee, behind the shoe
  knee: [Track, Track];
  ride: [Track, Track]; // ...and the charges in the sole, a little
};
const known = new WeakMap<ElementTimeline, Moves>();

const solve = (el: ElementTimeline): Moves => {
  const opens = opensAt(el, Infinity) ?? el.start;
  const p = el.spec.props;
  const last = Math.max(...el.actions.map((a) => a.to), opens);
  const n = size(Math.min(el.end, last + 60) - opens);
  const feet = el.actions.filter((a) => a.action === "setFoot");
  const lands = feet.filter((a) => a.params.lift === 0);
  const height = (frame: number) => {
    let lift = p.lift as number;
    for (const a of feet) {
      if (frame < a.from) break;
      const u = rawProgress(a, frame);
      // Down it falls, faster to the end: told to cruise, only a little.
      const e = a.params.lift === 0 ? (a.params.ease === "cruise" ? u * (0.7 + 0.3 * u) : u * u) : phase(a, frame);
      lift = lerp(lift, a.params.lift, e);
    }
    return lift;
  };
  const raw = make(n, (t) => height(Math.max(t, 0) + opens));
  const falling = make(n, (t) => (lands.some((a) => t + opens >= a.from && t + opens < a.to) ? 1 : 0));
  // Going up it sets out late and swings a little past, and settles; falling it
  // keeps to its cue.
  const late = spring(mapT((h, down) => (down ? 0 : h), raw, falling), 2.9, 0.5);
  const lift = mapT((h, up, down) => (down ? h : h === 0 ? 0 : Math.max(0, up)), raw, late, falling);

  const shift = (frame: number) => {
    let dx = 0;
    for (const a of el.actions) {
      if (a.action !== "slide" || frame < a.from) continue;
      // Told while the shoe is still coming down it starts as it lands: it rubs.
      const down = Math.max(a.from, ...lands.map((q) => q.to).filter((f) => f <= a.to && f <= frame));
      const held = lands.some((q) => q.from <= frame && frame < q.to);
      dx = held ? dx : lerp(dx, a.params.dx, phase({ ...a, from: down }, frame));
    }
    return dx;
  };
  const dx = make(n, (t) => shift(Math.max(t, 0) + opens));

  // Off the rug heel first, over the ball; down heel first, and the toes slap
  // after it.
  const peel = make(n, (t) => {
    const f = t + opens;
    return feet.reduce((sum, a, i) => {
      const from = i ? feet[i - 1].params.lift : p.lift;
      return a.params.lift > 0 && from === 0 ? Math.max(sum, 8 * hill(f, a.from - 1, a.from + 5, a.from + 7, a.from + 17)) : sum;
    }, 0);
  });
  const heel = make(n, (t) => {
    const f = t + opens;
    return lands.reduce((sum, a) => sum + 4.5 * hill(f, a.from, (a.from + a.to) / 2, a.to, a.to + 3.5), 0);
  });
  const swing = spring(peel, 3, 0.45);
  const deg = mapT((a, b, h, down) => lerp(a, b, down ? 0 : smooth01((h - 10) / 60)) , peel, swing, lift, falling).map((v, i) => v - heel[i]);
  const toe = mapT((d, h) => Math.max(0, d) * (1 - smooth01(h / 45)), deg, lift);

  const press = make(n, (t) =>
    lands.reduce((sum, a) => {
      const u = t + opens - a.to;
      if (u < -1) return sum;
      return sum + (u < 2 ? smooth01((u + 1) / 3) : Math.exp(-(u - 2) / 3.6) * Math.cos((u - 2) * 0.62));
    }, 0),
  );
  const behind = (x: Track, hz: number, z: number, most: number) => mapT((a, b) => soft((a - b) / 2, most), spring(x, hz, z), x);
  const sway = make(n, (t) => 2.2 * Math.sin(t * 0.075 + 1));
  const pair = (hz: number, z: number, most: number): [Track, Track] => [behind(dx, hz, z, most), behind(lift, hz, z, most).map((v) => -v)];
  const hem = pair(3.1, 0.55, 7);
  const knee = pair(1.9, 0.6, 30);
  return {
    opens,
    lift,
    dx,
    deg,
    toe,
    press,
    hem: [mapT((a, b) => a + b, hem[0], sway), hem[1]],
    knee: [mapT((a, b) => a + 3 * b, knee[0], sway), knee[1]],
    ride: pair(4.5, 0.55, 3),
  };
};

export type Tread = { lift: number; dx: number; deg: number; toe: number; press: number; hem: P; knee: P; ride: P };
export const treadAt = (el: ElementTimeline, frame: number): Tread => {
  let m = known.get(el);
  if (!m) known.set(el, (m = solve(el)));
  const t = frame - m.opens;
  const at = (x: Track) => read(x, t);
  const two = ([x, y]: [Track, Track]): P => [at(x), at(y)];
  return { lift: at(m.lift), dx: at(m.dx), deg: at(m.deg), toe: at(m.toe), press: at(m.press), hem: two(m.hem), knee: two(m.knee), ride: two(m.ride) };
};

// Where the drawing's origin is: with the heel up it turns over the ball.
export const heelAt = (t: Pick<Tread, "lift" | "dx" | "deg">): P => {
  const over: P = [t.deg > 0 ? BALL * SCALE : 0, 0];
  return add([SHOE_AT[0] + t.dx, SHOE_AT[1] - t.lift], add(over, turn([-over[0], 0], t.deg)));
};
// A point of the sole, by where it is with the shoe standing: `x` along the
// frame, `up` over the bottom.
export const inSole = (t: Pick<Tread, "lift" | "dx" | "deg" | "toe">, x: number, up: number): P => {
  const q: P = [x - SHOE_AT[0], -up];
  const ball: P = [BALL * SCALE, 0];
  const bent = q[0] > ball[0] ? add(ball, turn(add(q, [-ball[0], 0]), -t.toe)) : q;
  return add(heelAt(t), turn(bent, t.deg));
};
