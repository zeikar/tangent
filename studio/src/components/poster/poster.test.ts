import { describe, expect, it } from "vitest";
import storyboard from "../../../../episodes/007-static-electricity/storyboard.json";
import cues from "../../../../episodes/007-static-electricity/cues.json";
import { Action, ElementTimeline, resolveTimeline } from "../../storyboard/timeline";
import { gripSeat } from "./hands";
import { keyAt, SUNK, throughKey } from "./KeyStage";
import { ellipse, tube } from "./kit";
import { toScreen } from "./light";
import { shoeAt } from "./ShoeStage";
import { stageAt } from "./Stage";
import { compareAt } from "./TouchCompare";
import { atDoor } from "./hook";
import { hairPoints, headPoint } from "./child";
import { K } from "./body";
import { handShapes, holdOf, SHAPES, still } from "./jointHand";
import { read } from "./motion";
import { inSole, SHOE_AT } from "./tread";
import { lifts, theWalk, WALK_N } from "./walk";

// Episode 007's own storyboard and cues, frame by frame: the counts its
// explanation rests on.
const els = resolveTimeline(storyboard as never, cues as never);
const shot = (id: string) => els.find((e) => e.spec.id === id)!;
const views = <V>(el: ElementTimeline, at: (el: ElementTimeline, f: number) => V | null) =>
  Array.from({ length: Math.min(el.end, cues.durationInFrames) - el.start }, (_, i) => el.start + i).flatMap((f) => {
    const v = at(el, f);
    return v ? [{ f, v }] : [];
  });

describe("charges", () => {
  it("come in pairs, + on the rug and - on the child, up to four each", () => {
    for (const id of ["walk1", "walk2"]) {
      const all = views(shot(id), stageAt);
      for (const { v } of all) expect(v.plus.map((q) => q.s > 0)).toEqual(v.minus.map((q) => q.s > 0));
      expect(all[all.length - 1].v.minus).toHaveLength(4);
    }
  });

  it("balance in the close-ups, but for the word that names + before -", () => {
    const signs = shot("shoe").actions.filter((a) => a.action === "sign");
    for (const id of ["shoe", "shoe2"])
      for (const { f, v } of views(shot(id), shoeAt)) {
        if (id === "shoe" && f >= signs[0].from && f <= signs[1].from + 6) continue;
        const plus = v.places.filter((q) => q.rug === "+").length;
        const minus = v.places.filter((q) => q.sole === "-").length + v.flyers.filter((q) => q.kind === "-").length;
        expect([f, minus]).toEqual([f, plus]);
      }
  });

  it("are the same four through the key and in both rows of the comparison", () => {
    for (const { v } of views(shot("key"), keyAt)) expect(v.minus).toHaveLength(4);
    for (const { v } of views(shot("compare"), compareAt)) expect(v.rows.map((r) => r.minus.length)).toEqual([4, 4]);
  });
});

describe("charges through the key", () => {
  // One line of four across the front finger would be the bare finger's picture.
  it("go in each at its own finger and come out together on the blade", () => {
    const tf = { at: [0, 0] as const, deg: 0, s: 1 };
    for (let t = 0; t < 1; t += 0.02) {
      const all = [0, 1, 2, 3].map((i) => throughKey(tf, i, t, [80, 0], [140, 0], 28));
      for (const q of all) expect(q.s).toBeCloseTo(all[0].s, 6);
      all.forEach((q, i) => {
        if (t < SUNK) expect(q.at).toEqual(gripSeat(i));
        else expect(q.at[0]).toBeGreaterThan(-160); // off the hand
      });
    }
  });
});

describe("a shot told something it can't do", () => {
  const act = (action: string, params = {}): Action => ({ action, params, from: 0, to: 10, ease: (t) => t });
  const told = (id: string, actions: Action[], props = {}): ElementTimeline => {
    const el = shot(id);
    return { ...el, spec: { ...el.spec, visibleAtStart: true, props: { ...el.spec.props, ...props } }, start: 0, actions };
  };
  it("says so", () => {
    expect(() => stageAt(told("walk1", [act("wlak")]), 5)).toThrow(/walk1: unknown action wlak/);
    expect(() => stageAt(told("touch", [act("gahter")]), 5)).toThrow(/touch: unknown action gahter/);
    expect(() => keyAt(told("key", [], { minus: 5 }), 5)).toThrow(/room for 4/);
    expect(() => stageAt(told("touch", [], { acting: undefined }), 5)).toThrow(/touch: acting "undefined"/);
    expect(() => stageAt(told("touch", [], { pose: { grip: 0 } }), 5)).toThrow(/no "grip"/);
    expect(() => stageAt(told("touch", [act("pose", { smile: 1 })]), 5)).toThrow(/no "smile"/);
  });
  it("moves the camera on either start, and sparks without a spark prop", () => {
    const cam = { x: 0, y: -300, zoom: 1 };
    for (const id of ["walk1", "touch"]) expect(stageAt(told(id, [act("camera", cam)]), 20)!.cam.zoom).toBeCloseTo(1);
    expect(stageAt(told("touch", [act("spark", { on: true })], { spark: undefined }), 5)!.spark!.power).toBe(1);
  });
});

describe("a tube", () => {
  it("has ends that bulge outward by their radius", () => {
    for (const [a, b] of [[[0, 0], [100, 0]], [[0, 0], [0, 100]], [[60, 80], [0, 0]]] as const) {
      const pts = tube([a, b], [20, 30]).match(/-?[\d.]+ -?[\d.]+/g)!.map((p) => p.split(" ").map(Number));
      const u = [(b[0] - a[0]) / 100, (b[1] - a[1]) / 100];
      const along = pts.map((p) => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]);
      expect(Math.min(...along)).toBeCloseTo(-20, 1);
      expect(Math.max(...along)).toBeCloseTo(130, 1);
    }
  });
});

describe("a round shape drifting slowly", () => {
  // The collar while the child breathes: a few hundredths a frame. As an arc its
  // end jumped by a pixel or more on a radius rounded one way and then the other.
  it("drifts evenly, its ends too", () => {
    const at = (f: number) => {
      const [x, y] = [0.037 * f, 0.021 * f];
      return tube([[x, y], [58 + x, 8 + y], [112 + x, -2 + y]], [25.03, 27, 25.03]) + ellipse(40 + x, 60 + y, 33.03, 33.03);
    };
    const nums = (f: number) => at(f).match(/-?[\d.]+/g)!.map(Number);
    expect(at(0)).not.toContain("A");
    for (let f = 1; f < 60; f++) {
      const [a, b, c] = [nums(f - 1), nums(f), nums(f + 1)];
      b.forEach((v, i) => expect(Math.abs(v - (a[i] + c[i]) / 2)).toBeLessThan(0.0015));
    }
  });
});

describe("the shoe", () => {
  it("rubs along the rug, never through the air", () => {
    let dx = 0;
    for (const { f, v } of views(shot("shoe"), shoeAt)) {
      if (v.dx !== dx) expect(v.lift, `f${f}`).toBeCloseTo(0, 6);
      dx = v.dx;
    }
    expect(dx).toBeGreaterThan(100);
  });

  it("comes down on its word, not before, and never through the rug", () => {
    const el = shot("shoe");
    const lands = el.actions.filter((a) => a.action === "setFoot" && a.params.lift === 0);
    expect(lands).toHaveLength(2);
    for (const a of lands) {
      expect(shoeAt(el, a.to)!.lift).toBeCloseTo(0, 6);
      expect(shoeAt(el, a.to - 1)!.lift).toBeGreaterThan(1);
    }
    for (const { f, v } of views(el, shoeAt))
      for (const x of [240, 634, 800]) expect(inSole(v, x, 0)[1], `f${f} x${x}`).toBeLessThan(SHOE_AT[1] + 1);
  });

  it("moves the same whichever frame is drawn first", () => {
    const seen = JSON.stringify(shoeAt(shot("shoe"), 230));
    const other = resolveTimeline(storyboard as never, cues as never).find((e) => e.spec.id === "shoe")!;
    for (const f of [560, 140, 505]) shoeAt(other, f);
    expect(JSON.stringify(shoeAt(other, 230)) === seen).toBe(true);
  });
});

describe("the child", () => {
  // Both performances, sampled four times a frame.
  const every = (frames: number) => Array.from({ length: frames * 4 }, (_, i) => i / 4);
  const door = () => ["hook", "touch", "offer", "relief"].map((id) => atDoor(shot(id)).body);

  it("never slides a planted foot", () => {
    for (const [body, stands] of [[theWalk().body, 2] as const, ...door().map((b) => [b, 1] as const)])
      for (const side of ["n", "f"] as const) {
        const spots: number[] = [];
        for (const t of every(130)) {
          // flat on the floor: the ankle stands still over it
          if (Math.abs(read(body.pitch[side], t)) > 1e-9 || Math.abs(read(body.ankle[side][1], t) - 42) > 1e-9) continue;
          const x = read(body.ankle[side][0], t);
          if (!spots.some((s) => Math.abs(s - x) < 1e-6)) spots.push(x);
        }
        expect(spots.length).toBeGreaterThanOrEqual(stands);
        for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) expect(Math.abs(a - b)).toBeGreaterThan(10);
      }
  });

  it("never bends an elbow or a knee backwards", () => {
    const ang = (a: readonly [number, number], b: readonly [number, number]) => Math.atan2(b[0] - a[0], a[1] - b[1]);
    for (const body of [theWalk().body, ...door()])
      for (const side of ["n", "f"] as const) {
        const at = (q: "shoulder" | "elbow" | "wrist" | "hipJoint" | "knee" | "ankle", t: number) => [read(body[q][side][0], t), read(body[q][side][1], t)] as const;
        for (const t of every(130)) {
          const turn = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
          expect(turn(ang(at("elbow", t), at("wrist", t)) - ang(at("shoulder", t), at("elbow", t))), `${side} elbow ${t}`).toBeGreaterThan(0);
          expect(turn(ang(at("hipJoint", t), at("knee", t)) - ang(at("knee", t), at("ankle", t))), `${side} knee ${t}`).toBeGreaterThan(0);
        }
      }
  });

  it("moves the same whichever frame is drawn first", () => {
    const el = shot("hook");
    const seen = JSON.stringify(stageAt(el, 90));
    // another render thread: its own timeline, its frames in another order
    const other = resolveTimeline(storyboard as never, cues as never).find((e) => e.spec.id === "hook")!;
    for (const f of [130, 3, 41]) stageAt(other, f);
    expect(JSON.stringify(stageAt(other, 90)) === seen).toBe(true);
  });

  it("has lifted a foot four times, near and far in turn, when the body is named", () => {
    const b7 = cues.beats.find((b) => b.id === "B7")!;
    const named = b7.captions.find((c) => c.word === "몸에")!.frame - b7.startFrame;
    expect(lifts(named - 8).map((l) => l.side)).toEqual(["n", "f", "n", "f"]); // 8: a - is up in a quarter of a second
    expect(lifts(WALK_N)).toHaveLength(4);
  });

  it("keeps hold of a key when startled, and else lets the hand fly open", () => {
    const flinch = { action: "flinch", params: {}, from: 0, to: 20, ease: (t: number) => t };
    for (const [id, key] of [["relief", true], ["touch", false]] as const) {
      const told = { ...shot(id), spec: { ...shot(id).spec, visibleAtStart: true, props: { ...shot(id).spec.props, acting: "zap" } }, start: 0, actions: [flinch] };
      const seen = Array.from({ length: 90 }, (_, f) => stageAt(told, f)!);
      const closed = seen.map((v) => Math.min(...v.pose.grip.f.curl.flat()));
      if (key) expect(Math.min(...closed)).toBeGreaterThan(0.9);
      else expect(Math.min(...closed)).toBeLessThan(0.6);
      for (const v of seen) expect(v.look.key).toBe(key);
      expect(seen[0].spark!.power).toBe(0); // no spark was told
    }
  });

  // Near is a right hand from its back, far a left one from its palm: both have
  // the thumb forward (+x) when they hang, and up when they reach for the door.
  it("has its thumbs on the right side", () => {
    const pose = stageAt(shot("hook"), 5)!.pose;
    for (const [angle, on] of [[0, 0], [Math.PI / 2, 1]] as const)
      for (const side of ["n", "f"] as const) {
        const at = handShapes({ ...pose, wrist: { n: [0, 0], f: [0, 0] }, grip: { n: still(SHAPES.open, angle), f: still(SHAPES.open, angle) } }, side);
        const tip = at[at.length - 1].match(/-?[\d.]+/g)!.map(Number);
        expect(on ? -tip[1] : tip[0]).toBeGreaterThan(25);
      }
    expect(() => holdOf("fist")).toThrow("fist");
  });

  it("keeps a startled mouth clear of the collar", () => {
    for (const id of ["hook", "touch", "relief"])
      for (const { f, v } of views(shot(id), stageAt)) {
        const { chest, collar, turn, face } = v.pose;
        if (face.o < 0.5 || turn > 0.2) continue;
        const [x, y] = headPoint(v.pose, [101, -44 - 10 * face.o]);
        const at = [x / K - chest[0] - 4 - collar[0], -y / K - chest[1] - 17 - collar[1]];
        const up = Math.cos(collar[2]) * at[1] - Math.sin(collar[2]) * at[0];
        const along = Math.cos(collar[2]) * at[0] + Math.sin(collar[2]) * at[1];
        if (along < 72) expect(up, `${id} f${f}`).toBeGreaterThan(24); // the collar's upper edge
      }
  });

  it("keeps the hair in the frame at the door", () => {
    const wide = shot("hook").actions.find((a) => a.action === "camera")!.from; // then the camera moves out
    for (const id of ["hook", "touch", "offer", "relief"])
      for (const { f, v } of views(shot(id), stageAt)) {
        if (id === "hook" && f >= wide) break;
        const pts = hairPoints(v.pose);
        const [x, y] = toScreen(v.cam, [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1]))]);
        expect(x, `f${f}`).toBeGreaterThan(8);
        expect(y, `f${f}`).toBeGreaterThan(8);
      }
  });
});
