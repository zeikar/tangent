import React from "react";
import { useCurrentFrame } from "remotion";
import { lerp } from "../../storyboard/timeline";
import { poster, VIDEO } from "../../style/theme";
import { add, mixP, P, poly, turn, useSafeId } from "./kit";

// The poster look's light: one huge hard-edged shape a shot, the lit picture
// inside it and the dark one outside. It may morph during a camera move; it
// never opens or closes as a wipe.

const { color: c } = poster;

export type Light = P[];
// A light as a storyboard gives it, in the shot's world units: a tilted
// ellipse, or a quad (tl, tr, br, bl) whose left side bends at `mid`.
export type LightSpec =
  | { disc: [at: P, rx: number, ry: number, deg: number] }
  | { wedge: [P, P, P, P]; mid: P };

const N = 240; // points in every light, so any two can morph
export const lightOf = (spec: LightSpec): Light => {
  if ("disc" in spec) {
    const [at, rx, ry, deg] = spec.disc;
    return Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2 - Math.PI;
      return add(at, turn([Math.cos(a) * rx, Math.sin(a) * ry], deg));
    });
  }
  const [tl, tr, br, bl] = spec.wedge;
  const path: P[] = [spec.mid, tl, tr, br, bl, spec.mid];
  const share = [0.125, 0.25, 0.25, 0.25, 0.125];
  return Array.from({ length: N }, (_, i) => {
    let t = i / N;
    let k = 0;
    while (k < 4 && t >= share[k] - 1e-9) t -= share[k++];
    return mixP(path[k], path[k + 1], t / share[k]);
  });
};
export const mixLight = (a: Light, b: Light, t: number): Light => a.map((p, i) => mixP(p, b[i], t));

// Whether the light falls on a point.
export const lit = (light: Light, [x, y]: P) =>
  light.reduce((inside, [ax, ay], i) => {
    const [bx, by] = light[(i + 1) % light.length];
    return ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !inside : inside;
  }, false);

export const LightCut: React.FC<{ light: Light; dark: React.ReactNode; children: React.ReactNode }> = ({ light, dark, children }) => {
  const id = useSafeId();
  const frame = useCurrentFrame();
  return (
    <>
      {dark}
      <clipPath id={id}>
        <path d={poly(light)} />
      </clipPath>
      {/* Keyed by the frame, so it is rebuilt every frame: over a long render
          Chrome keeps stale tiles of a clipped layer, and the light's edge
          breaks into black squares. Stills never show it (check-render's
          `tiles` compares the two). */}
      <g key={frame} clipPath={`url(#${id})`}>
        {/* One layer, cut once: cut piece by piece, the wall would show
            through the soft edge of whatever stands in front of it. */}
        <g opacity={0.999}>{children}</g>
      </g>
    </>
  );
};

// A shot's camera: the world point it holds at screen (540, 800), and the zoom.
export type Cam = { x: number; y: number; zoom: number };
const AT: P = [VIDEO.width / 2, 800];
export const View: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <g transform={`translate(${AT[0]} ${AT[1]}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
);
export const toScreen = (cam: Cam, [x, y]: P): P => [AT[0] + (x - cam.x) * cam.zoom, AT[1] + (y - cam.y) * cam.zoom];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => {
  // zoom moves geometrically and the point under the camera with it, so a move
  // out neither rushes nor swings
  const zoom = a.zoom * (b.zoom / a.zoom) ** t;
  const k = a.zoom === b.zoom ? t : (1 / zoom - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom);
  return { zoom, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
};

// The floor ends in flat night, under which the caption stands: below `y`, a
// height over the ground where the child stands, drawn inside the View so that
// it keeps its place under the feet whatever the camera does. `solid` 0..1.
export const Night: React.FC<{ y: number; solid: number }> = ({ y, solid }) =>
  solid > 0 ? <path d={`M-4000 ${y - 160}L4000 ${y + 160}V3000H-4000Z`} fill={c.night} opacity={solid} /> : null;
