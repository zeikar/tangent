import { describe, expect, it } from "vitest";
import storyboard from "../../../../episodes/007-static-electricity/storyboard.json";
import cues from "../../../../episodes/007-static-electricity/cues.json";
import { Action, ElementTimeline, resolveTimeline } from "../../storyboard/timeline";
import { hairSpan } from "./hook";
import { gripSeat, onHand } from "./hands";
import { ENTERED, keyAt, throughKey } from "./KeyStage";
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
  it("leave the four fingers together, side by side, and meet only in the metal", () => {
    const tf = { at: [0, 0] as const, deg: -8, s: 1 };
    const at = (i: number, t: number) => throughKey(tf, i, t, [80, 0], [140, 0], 28);
    for (let t = 0; t <= ENTERED; t += ENTERED / 12) {
      const all = [0, 1, 2, 3].map((i) => at(i, t));
      const gone: number[] = [];
      all.forEach((q, i) => {
        const [from, to] = [onHand(tf, gripSeat(i)), at(i, ENTERED).at];
        gone[i] = (q.at[1] - from[1]) / (to[1] - from[1]);
        expect(gone[i]).toBeCloseTo(gone[0], 6); // all as far on their way as the first
        if (i) expect(all[i - 1].at[0] - q.at[0]).toBeGreaterThan(30); // each in its own lane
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
