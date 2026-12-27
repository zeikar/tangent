import { Action, ElementTimeline } from "../../storyboard/timeline";
import { P } from "./kit";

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
    if (frame < a.from || a.action === "appear" || a.action === "exit") continue;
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
