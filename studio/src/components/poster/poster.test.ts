import { describe, expect, it } from "vitest";
import storyboard from "../../../../episodes/007-static-electricity/storyboard.json";
import cues from "../../../../episodes/007-static-electricity/cues.json";
import { ElementTimeline, resolveTimeline } from "../../storyboard/timeline";
import { hairSpan } from "./hook";
import { keyAt } from "./KeyStage";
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
