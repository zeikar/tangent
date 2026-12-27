import cuesJson from "../../../../episodes/007-static-electricity/cues.json";
import storyboardJson from "../../../../episodes/007-static-electricity/storyboard.json";
import { makeEpisode } from "../../storyboard/Episode";
import { Cues, Storyboard } from "../../storyboard/timeline";

export const staticElectricity = makeEpisode("007-static-electricity", {
  storyboard: storyboardJson as Storyboard,
  cues: cuesJson as Cues,
});
export const staticCues = cuesJson as Cues;
