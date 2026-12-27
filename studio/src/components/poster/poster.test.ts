import { describe, expect, it } from "vitest";
import storyboard from "../../../../episodes/007-static-electricity/storyboard.json";
import cues from "../../../../episodes/007-static-electricity/cues.json";
import { Action, ElementTimeline, resolveTimeline } from "../../storyboard/timeline";
import { hairSpan } from "./hook";
import { gripSeat } from "./hands";
import { keyAt, SUNK, throughKey } from "./KeyStage";
import { ellipse, tube } from "./kit";
import { toScreen } from "./light";
import { shoeAt } from "./ShoeStage";
import { stageAt, WALK_N } from "./Stage";
import { compareAt } from "./TouchCompare";
import { footAt, STEP_F } from "./walk";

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
  });
  it("moves the camera and swells the signs on either start, and sparks without a spark prop", () => {
    const cam = { x: 0, y: -300, zoom: 1 };
    for (const id of ["walk1", "touch"]) expect(stageAt(told(id, [act("camera", cam), act("pulse", { part: "minus" })]), 20)!.cam.zoom).toBeCloseTo(1);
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
  });
});

describe("the child", () => {
  it("never slides a planted foot", () => {
    for (const side of ["near", "far"] as const) {
      const spot = new Map<number, number>();
      for (let i = 0; i <= WALK_N + STEP_F; i++) {
        const foot = footAt(12 + i, side, 4);
        if (!foot.planted || foot.deg > 0) continue; // on its ball the heel swings
        const x = spot.get(foot.k) ?? foot.heel[0];
        expect(foot.heel[0]).toBeCloseTo(x, 6);
        spot.set(foot.k, x);
      }
      expect(spot.size).toBeGreaterThan(1);
    }
  });

  it("keeps hold of a key when startled", () => {
    const flinch = { action: "flinch", params: {}, from: 0, to: 20, ease: (t: number) => t };
    for (const [id, holds] of [["relief", ["key"]], ["touch", ["point", "half", "open", "curl"]]] as const) {
      const told = { ...shot(id), spec: { ...shot(id).spec, visibleAtStart: true }, start: 0, actions: [flinch] };
      const seen = new Set(Array.from({ length: 90 }, (_, f) => stageAt(told, f)!.pose.hold));
      expect([...seen].sort()).toEqual([...holds].sort());
      expect(stageAt(told, 0)!.spark!.power).toBe(0); // no spark was told
    }
  });

  it("never has a right hand on the reaching arm", () => {
    const el = shot("relief");
    const told = (props: object) => () =>
      stageAt({ ...el, spec: { ...el.spec, visibleAtStart: true, props: { ...el.spec.props, ...props } }, start: 0, actions: [] }, 0);
    for (const hold of ["point", "half", "open", "key", "curl"]) expect(told({ hold })()!.pose.hold).toBe(hold);
    for (const hold of ["fist", "mitten"]) expect(told({ hold })).toThrow(hold);
    expect(told({ pose: { hold: "fist" } })).toThrow("fist");
  });

  it("keeps the hair in the frame at the door", () => {
    const wide = shot("hook").actions.find((a) => a.action === "camera")!.from; // then the camera moves out
    for (const id of ["hook", "touch", "offer", "relief"])
      for (const { f, v } of views(shot(id), stageAt)) {
        if (id === "hook" && f >= wide) break;
        const { left, top } = hairSpan(v.pose);
        const [x, y] = toScreen(v.cam, [left, top]);
        expect(x, `f${f}`).toBeGreaterThan(8);
        expect(y, `f${f}`).toBeGreaterThan(8);
      }
  });
});
