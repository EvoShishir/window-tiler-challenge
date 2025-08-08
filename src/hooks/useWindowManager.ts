import { useState, useRef } from "react";
import { WindowType, LayoutNode, Dragging, Indicator } from "../types";
import { makeWindow } from "../utils/windowUtils";
import { removeFromLayout } from "../utils/layoutUtils";

export const useWindowManager = () => {
  const [floating, setFloating] = useState<WindowType[]>(() => [
    makeWindow(),
    makeWindow(),
  ]);
  const [layout, setLayout] = useState<LayoutNode | null>(null);
  const [dragging, setDragging] = useState<Dragging>(null);
  const [indicator, setIndicator] = useState<Indicator>(null);
  const zRef = useRef(1000);

  const bringToFront = (id: string) => {
    setFloating((f) => {
      const idx = f.findIndex((x) => x.id === id);
      if (idx === -1) return f;
      const arr = [...f];
      arr[idx].z = ++zRef.current;
      return arr;
    });
  };

  const addWindow = () => setFloating((s) => [...s, makeWindow()]);

  const closeWindow = (id: string) => {
    setFloating((f) => f.filter((x) => x.id !== id));
    if (!layout) return;
    const newLayout = removeFromLayout(layout, id);
    setLayout(newLayout);
  };

  const undockFromLayout = (
    nodePath: ("a" | "b")[],
    id: string,
    pos: Omit<WindowType, "z" | "snapped">
  ) => {
    const newLayout = removeFromLayout(layout, id);
    setLayout(newLayout);
    setFloating((f) => [
      ...f,
      {
        ...pos,
        id,
        z: ++zRef.current,
        snapped: false,
      },
    ]);
  };

  return {
    floating,
    setFloating,
    layout,
    setLayout,
    dragging,
    setDragging,
    indicator,
    setIndicator,
    bringToFront,
    addWindow,
    closeWindow,
    undockFromLayout,
  };
};
