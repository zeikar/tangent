import { cutOut, P } from "./kit";

// The key, one design for the wide shots and the close-ups, after studio/out/
// 007-keys/07-key-idea.png: a ring, a straight barrel, two teeth. Its tip is the
// origin, it lies back along -x, and the teeth are on +y, the little finger's
// side of the hand that holds it.

const RING = { x: -59, r: 15, hole: 8 };
const BAR = 4.4; // half the barrel's width
// prettier-ignore
const BLADE: P[] = [[-48, -BAR], [-4, -BAR], [0, 0], [-4, BAR], [-4, 13], [-12, 13], [-12, BAR], [-17, BAR], [-17, 11], [-25, 11], [-25, BAR], [-48, BAR]];
const circle = (r: number) =>
  Array.from({ length: 28 }, (_, i): P => {
    const a = (i / 14) * Math.PI;
    return [RING.x + r * Math.cos(a), r * Math.sin(a)];
  });

// `place` puts one of its points into the picture.
export const keyPath = (place: (p: P) => P) =>
  cutOut(BLADE.map(place)) +
  cutOut(circle(RING.r).map(place)) +
  cutOut(circle(RING.hole).map(place), true);
