import React from "react";
import { AbsoluteFill } from "remotion";
import { Caption } from "../storyboard/timeline";
import { color, content, font, poster, type, zone } from "../style/theme";
import { Sign, SignKind } from "./poster/signs";
import { Tex } from "./Tex";

// Phrase captions in the caption band: plain text with $...$ math, each shown
// from its anchor until the next one, cutting in. The first is on screen from
// frame 0 (resolveCaptions), so the feed's first frame shows it whole. With
// `signs` (the poster look), $+$ and $-$ are the picture's own charge discs: a
// bare minus next to Korean reads as a dash.

export const Captions: React.FC<{ captions: Caption[]; frame: number; signs?: boolean }> = ({ captions, frame, signs }) => {
  const i = captions.findIndex((c) => frame >= c.from && frame < c.to);
  if (i < 0) return null;
  const cur = captions[i];
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: content.left,
          width: content.right - content.left,
          top: zone.caption.top,
          height: zone.caption.bottom - zone.caption.top,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          wordBreak: "keep-all",
          ...type.caption,
          fontFamily: font.sans,
          color: color.text,
        }}
      >
        <div data-text="caption">
          {/* Display style: an inline \frac would set its digits at half the caption's
              size. Bold: regular KaTeX reads lighter than the bold caption text. */}
          {cur.text.split("$").map((seg, i) =>
            i % 2 && signs && (seg === "+" || seg === "-") ? (
              <CaptionSign key={i} sign={seg} />
            ) : i % 2 ? (
              <Tex key={i} tex={`\\displaystyle\\boldsymbol{${seg}}`} />
            ) : (
              <React.Fragment key={i}>{seg}</React.Fragment>
            ),
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CaptionSign: React.FC<{ sign: SignKind }> = ({ sign }) => {
  const d = poster.captionSign;
  return (
    <svg
      width={d}
      height={d}
      viewBox={`${-d / 2} ${-d / 2} ${d} ${d}`}
      style={{ marginRight: poster.captionSignGap, verticalAlign: "middle", position: "relative", top: -3 }}
    >
      <Sign at={[0, 0]} r={d / 2.2} sign={sign} />
    </svg>
  );
};
