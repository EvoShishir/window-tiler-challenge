import type { WindowType } from "../types";

let idCounter = 1;

export const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const randColor = () =>
  `hsl(${Math.floor(Math.random() * 360)} 70% 60%)`;

export function makeWindow(): WindowType {
  const w = 320;
  const h = 220;
  const vw = Math.max(document.documentElement.clientWidth || 800, 800);
  const vh = Math.max(document.documentElement.clientHeight || 600, 600);
  return {
    id: `win-${idCounter++}`,
    color: randColor(),
    x: rand(40, Math.max(40, vw - w - 40)),
    y: rand(40, Math.max(40, vh - h - 120)),
    w,
    h,
    z: idCounter,
    snapped: false,
  };
}
