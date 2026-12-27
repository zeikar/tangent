import cuesJson from "../../../../episodes/008-warm-cool-breath/cues.json";
import storyboardJson from "../../../../episodes/008-warm-cool-breath/storyboard.json";
import { makeEpisode } from "../../storyboard/Episode";
import { Cues, Storyboard } from "../../storyboard/timeline";

export const warmCoolBreath = makeEpisode("008-warm-cool-breath", {
  storyboard: storyboardJson as Storyboard,
  cues: cuesJson as Cues,
});
export const breathCues = cuesJson as Cues;
