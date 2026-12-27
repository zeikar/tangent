import { describe, expect, it } from "vitest";
import storyboard from "../../../../episodes/008-warm-cool-breath/storyboard.json";
import cues from "../../../../episodes/008-warm-cool-breath/cues.json";
import { resolveTimeline } from "../../storyboard/timeline";
import { AirView, CM, Grain, halfAt, JETS, solveAir } from "./air";
import { breathAt } from "./BreathStage";

// Episode 008's own shots: what reaches the hand is counted, since the count is
// the explanation (research.md C3, C5, C7).
const shot = (id: string) => resolveTimeline(storyboard as never, cues as never).find((e) => e.spec.id === id)!;
const steady = (jet: "hoo" | "haa", cm: number): AirView[] => {
  const el = shot("lane");
  const spec = { ...el.spec, visibleAtStart: true, props: { ...el.spec.props, mouth: jet, blowing: true, hand: cm } };
  return solveAir({ ...el, spec, start: 0, end: 400, actions: [] }, 0, 400, { hand: () => cm * CM, drawn: () => 0, wind: () => 0 });
};
const share = (views: AirView[], where: (g: Grain) => boolean) => {
  const all = views.flatMap((v) => v.air.filter((g) => g.s > 0.5 && where(g)));
  return all.filter((g) => !g.blue).length / all.length;
};
const inJet = (jet: "hoo" | "haa", from: number, to: number, across = 1) => (g: Grain) =>
  g.at[0] > from * CM && g.at[0] < to * CM && Math.abs(g.at[1]) < across * halfAt(JETS[jet], g.at[0]);

describe("what reaches the hand", () => {
  const [hoo, haa, near] = [steady("hoo", 15), steady("haa", 15), steady("hoo", 1)];
  it("is mostly the room's air from pursed lips, also in the middle", () => {
    expect(share(hoo, inJet("hoo", 10, 12.5))).toBeGreaterThan(0.2);
    expect(share(hoo, inJet("hoo", 10, 12.5))).toBeLessThan(0.36);
    // the middle of the jet at the hand: 0.31 (C3)
    expect(share(hoo, inJet("hoo", 12, 14, 0.35))).toBeGreaterThan(0.22);
    expect(share(hoo, inJet("hoo", 12, 14, 0.35))).toBeLessThan(0.4);
    expect(share(hoo, (g) => g.near > 0.9)).toBeLessThan(0.3);
  });
  it("is mostly breath from an open mouth", () => {
    // about 0.8 in the middle: 0.79 (C5)
    expect(share(haa, inJet("haa", 12, 14, 0.35))).toBeGreaterThan(0.75);
    expect(share(haa, inJet("haa", 12, 14, 0.35))).toBeLessThan(0.85);
    expect(share(haa, inJet("haa", 10, 13))).toBeGreaterThan(0.62);
  });
  it("is all breath 1 cm from the lips", () => {
    expect(share(near, (g) => g.near > 0)).toBe(1);
  });
});

describe("the breath's shot", () => {
  it("ends on the very grains and the pose the short opens on", () => {
    const last = cues.durationInFrames - 1;
    const [first, end] = [breathAt(shot("blow"), 0)!, breathAt({ ...shot("try"), end: last + 1 }, last)!];
    const own = (v: typeof first) => v.plain.air.filter((g) => !g.blue).map((g) => g.at.map((q) => q.toFixed(3)));
    expect(own(end)).toEqual(own(first));
    expect(end.color).toBe(0);
    expect(end.pose.face.brow).toBeCloseTo(first.pose.face.brow, 2);
    expect(Math.hypot(end.pose.head[0] - first.pose.head[0], end.pose.head[1] - first.pose.head[1])).toBeLessThan(0.05);
  });
  it("moves the same whichever frame is drawn first", () => {
    const seen = JSON.stringify(breathAt(shot("lane"), 520));
    const other = shot("lane");
    for (const f of [700, 260, 410]) breathAt(other, f);
    expect(JSON.stringify(breathAt(other, 520)) === seen).toBe(true);
  });
});
