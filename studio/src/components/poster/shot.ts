import { Action, ElementTimeline } from "../../storyboard/timeline";
import { VIDEO } from "../../style/theme";
import { P, ramp } from "./kit";
import { Cam, mixCam } from "./light";

// What the poster shots (Stage, ShoeStage, KeyStage, TouchCompare) share. Each
// is one element that fills the frame: background, light, figures and signs
// drawn together. Between shots the storyboard cuts ({cut: true}).

// The frame a shot opens on, or null while it isn't shown: an element exists
// from its beat's start, and a shot drawn early would hide the one before it.
export const opensAt = (el: ElementTimeline, frame: number): number | null => {
  const at = el.spec.visibleAtStart ? el.start : el.actions.find((a) => a.action === "appear")?.from;
  return at !== undefined && frame >= at ? at : null;
};

// Runs a shot's actions up to `frame`, in order, each by its name.
export const play = (el: ElementTimeline, frame: number, does: Record<string, (a: Action) => void>) => {
  for (const a of el.actions) {
    if (frame < a.from - (a.params.lead ?? 0) || a.action === "appear" || a.action === "exit") continue;
    if (!does[a.action]) throw new Error(`${el.spec.component} ${el.spec.id}: unknown action ${a.action} (here: ${Object.keys(does).join(", ")})`);
    does[a.action](a);
  }
};

export type Charge = { at: P; s: number; r: number; passing?: boolean };

// Part i of n's own share of an action, each `dur` frames long and starting
// evenly one after the other so that the last ends with the action: its
// progress 0..1, before its start 0.
export const inTurn = (a: Action, frame: number, i: number, n: number, dur: number) => {
  const span = a.to - a.from;
  const d = Math.min(dur, span * 0.6);
  const from = a.from + (n > 1 ? ((span - d) * i) / (n - 1) : 0);
  return Math.max(0, Math.min(1, (frame - from) / d));
};
// The frame part i lands on.
export const landsAt = (a: Action, i: number, n: number, dur: number) => {
  const span = a.to - a.from;
  const d = Math.min(dur, span * 0.6);
  return a.from + (n > 1 ? ((span - d) * i) / (n - 1) : 0) + d;
};
// A charge has mass: landed, it swells a little past its size and goes a little
// past its place (a share of its size), and settles. `frames` since it landed.
export const settle = (frames: number, much = 1) => {
  const t = Math.max(0, frames) / VIDEO.fps;
  const k = frames < 0 ? 0 : much * Math.exp(-9 * t);
  return { s: 1 + 0.22 * k * Math.cos(16 * t), past: 0.2 * k * Math.sin(16 * t) };
};

// A cut from wide to close, joined by one movement: the wide shot's `push`
// gathers speed right up to the shot's last frame, whatever its cue's length, and the close one, told how far out it
// `opens`, carries on from there and slows down.
export const pushed = (cam: Cam, a: Action, el: ElementTimeline, frame: number): Cam => mixCam(cam, a.params as Cam, ramp(frame, a.from, el.end - 1) ** 2.4);
const ARRIVES = 14; // frames
export const carriedOn = (cam: Cam, el: ElementTimeline, frame: number): Cam => {
  const out = (el.spec.props.opens as number | undefined) ?? 1;
  const left = (1 - ramp(frame, opensAt(el, frame) ?? frame, (opensAt(el, frame) ?? frame) + ARRIVES)) ** 3;
  return { ...cam, zoom: cam.zoom * out ** left };
};
