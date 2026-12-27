import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Arrow } from "../components/Arrow";
import { BaseCounter, counterState } from "../components/BaseCounter";
import { Body } from "../components/Body";
import { Camera, CameraState, cameraState, cameraTransform } from "../components/Camera";
import { bodyState } from "../components/bodies";
import { Captions } from "../components/Captions";
import { ColorChip } from "../components/ColorChip";
import { Compass } from "../components/Compass";
import { ConeBars } from "../components/ConeBars";
import { ConeCurves } from "../components/ConeCurves";
import { Dimension } from "../components/Dimension";
import { DirArrow } from "../components/DirArrow";
import { Equation } from "../components/Equation";
import { Funnel } from "../components/Funnel";
import { HalvingNest } from "../components/HalvingNest";
import { Hand } from "../components/Hand";
import { Hotel, hotelState } from "../components/Hotel";
import { LightLine, lightLineState } from "../components/LightLine";
import { Mirror, mirrorState } from "../components/Mirror";
import { Mismatch } from "../components/Mismatch";
import { Note } from "../components/Note";
import { NumberLine } from "../components/NumberLine";
import { NumberRow, numberRowState } from "../components/NumberRow";
import { OrbitPath } from "../components/OrbitPath";
import { PaperRect, paperState } from "../components/PaperRect";
import { Person, personState } from "../components/Person";
import { BreathCompare } from "../components/poster/BreathCompare";
import { BreathStage } from "../components/poster/BreathStage";
import { KeyStage } from "../components/poster/KeyStage";
import { ShoeStage } from "../components/poster/ShoeStage";
import { Stage } from "../components/poster/Stage";
import { TouchCompare } from "../components/poster/TouchCompare";
import { RimTrace } from "../components/RimTrace";
import { Ring } from "../components/Ring";
import { RoomArrows } from "../components/RoomArrows";
import { ScanBar } from "../components/ScanBar";
import { Scenery } from "../components/Scenery";
import { Sequence, sequenceState } from "../components/Sequence";
import { Spectrum } from "../components/Spectrum";
import { SpinArrow } from "../components/SpinArrow";
import { StarField } from "../components/StarField";
import { Tether, tetherState } from "../components/Tether";
import { cameraInset, color, content, poster, VIDEO, zone } from "../style/theme";
import { Cues, ElementTimeline, Params, resolveCaptions, resolveTimeline, Scene, Storyboard } from "./timeline";

type Component = {
  draw: React.FC<{ el: ElementTimeline; scene: Scene }>;
  // The live state it exposes to other elements (scene.state).
  state?: (el: ElementTimeline, scene: Scene) => unknown;
  // The elements it is drawn beneath; otherwise it draws in declaration order.
  beneath?: (props: Params) => string[];
  // It fills the frame with a picture that bleeds off its edges (data-full):
  // the probe reports the parts it marks as must-see instead of its shapes.
  full?: true;
};

const components: Record<string, Component> = {
  PaperRect: { draw: PaperRect, state: paperState },
  Mismatch: { draw: Mismatch, beneath: (p) => [p.a, p.b] },
  Equation: { draw: Equation },
  NumberLine: { draw: NumberLine },
  Dimension: { draw: Dimension },
  HalvingNest: { draw: HalvingNest },
  Note: { draw: Note },
  Body: { draw: Body, state: bodyState },
  OrbitPath: { draw: OrbitPath },
  Tether: { draw: Tether, state: tetherState },
  RimTrace: { draw: RimTrace },
  Compass: { draw: Compass },
  StarField: { draw: StarField },
  SpinArrow: { draw: SpinArrow },
  Arrow: { draw: Arrow },
  Mirror: { draw: Mirror, state: mirrorState },
  Person: { draw: Person, state: personState, beneath: (p) => p.beneath },
  Hand: { draw: Hand },
  DirArrow: { draw: DirArrow },
  Ring: { draw: Ring },
  Scenery: { draw: Scenery },
  Camera: { draw: Camera, state: cameraState },
  Spectrum: { draw: Spectrum },
  ColorChip: { draw: ColorChip },
  ConeCurves: { draw: ConeCurves },
  LightLine: { draw: LightLine, state: lightLineState },
  ConeBars: { draw: ConeBars },
  Hotel: { draw: Hotel, state: hotelState },
  RoomArrows: { draw: RoomArrows },
  NumberRow: { draw: NumberRow, state: numberRowState },
  Sequence: { draw: Sequence, state: sequenceState },
  BaseCounter: { draw: BaseCounter, state: counterState },
  Funnel: { draw: Funnel },
  ScanBar: { draw: ScanBar },
  BreathCompare: { draw: BreathCompare, full: true },
  BreathStage: { draw: BreathStage, full: true },
  Stage: { draw: Stage, full: true },
  ShoeStage: { draw: ShoeStage, full: true },
  KeyStage: { draw: KeyStage, full: true },
  TouchCompare: { draw: TouchCompare, full: true },
};

// Draw order is declaration order, except that an element drawn beneath
// others goes just below the first of them.
const drawOrder = (elements: ElementTimeline[]) => {
  const under = (e: ElementTimeline) => components[e.spec.component].beneath?.(e.spec.props);
  const order = elements.filter((e) => !under(e));
  for (const m of elements.filter(under)) {
    const at = under(m)!.map((id) => {
      const i = order.findIndex((e) => e.spec.id === id);
      if (i < 0) throw new Error(`${m.spec.id} is drawn beneath ${id}, which is not declared`);
      return i;
    });
    order.splice(Math.min(...at), 0, m);
  }
  return order;
};

// Plays an episode's storyboard: every element, alive from its beat's start
// to the end of its exit, driven by the cue frames in cues.json.
export const StoryboardPlayer: React.FC<{ storyboard: Storyboard; cues: Cues }> = ({ storyboard, cues }) => {
  const frame = useCurrentFrame();
  const elements = useMemo(() => resolveTimeline(storyboard, cues), [storyboard, cues]);
  const captions = useMemo(() => resolveCaptions(storyboard, cues), [storyboard, cues]);
  const order = useMemo(() => {
    for (const e of elements) {
      if (!components[e.spec.component]) throw new Error(`no component ${e.spec.component} for ${e.spec.id}`);
    }
    return drawOrder(elements);
  }, [elements]);

  const byId = useMemo(() => new Map(elements.map((e) => [e.spec.id, e])), [elements]);

  // Each element's state is computed once per frame, on first read.
  const sceneAt = (f: number): Scene => {
    const states = new Map<string, unknown>();
    const reading = new Set<string>();
    const scene: Scene = {
      frame: f,
      elements,
      state: (id, component) => {
        const el = byId.get(id);
        const expose = el?.spec.component === component ? components[component].state : undefined;
        if (!el || !expose) throw new Error(`${id} is not a ${component}`);
        if (!states.has(id)) {
          if (reading.has(id)) throw new Error(`${id}'s state depends on itself`);
          reading.add(id);
          states.set(id, expose(el, scene));
          reading.delete(id);
        }
        return states.get(id);
      },
      at: sceneAt,
    };
    return scene;
  };
  const scene = sceneAt(frame);

  const drawn = order
    .filter((e) => frame >= e.start && frame < e.end)
    .map((e) => {
      const { draw: C, full } = components[e.spec.component];
      // data-el: the element a frame's pixels belong to, for the probe.
      return (
        <div key={e.spec.id} data-el={e.spec.id} data-full={full} style={{ position: "absolute", inset: 0 }}>
          <C el={e} scene={scene} />
        </div>
      );
    });
  // With a camera, the picture is seen through it and clipped just inside the
  // visual zone; data-clip tells the probe what is cut away.
  const camera = elements.find((e) => e.spec.component === "Camera");
  const clip = [content.left + cameraInset, zone.visual.top + cameraInset, content.right - cameraInset, zone.visual.bottom - cameraInset];

  return (
    <AbsoluteFill style={{ background: storyboard.look === "poster" ? poster.color.night : color.bg }}>
      {camera ? (
        <div
          data-clip={clip.join(" ")}
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(${clip[1]}px ${VIDEO.width - clip[2]}px ${VIDEO.height - clip[3]}px ${clip[0]}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "0 0",
              transform: cameraTransform(scene.state(camera.spec.id, "Camera") as CameraState),
            }}
          >
            {drawn}
          </div>
        </div>
      ) : (
        drawn
      )}
      <div data-el="captions" style={{ position: "absolute", inset: 0 }}>
        <Captions captions={captions} frame={frame} signs={storyboard.look === "poster"} />
      </div>
    </AbsoluteFill>
  );
};
