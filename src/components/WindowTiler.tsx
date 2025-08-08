import React, { useRef } from "react";
import type { WindowType } from "../types";
import { useWindowManager, useDragHandler } from "../hooks";
import { FloatingWindow, LayoutRenderer, SnapIndicator } from "./index";

export default function WindowTiler() {
  const containerRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useWindowManager();

  const startDragFloat = (
    evt: React.MouseEvent<HTMLDivElement>,
    win: WindowType
  ) => {
    evt.preventDefault();
    bringToFront(win.id);
    const offsetX = evt.clientX - win.x;
    const offsetY = evt.clientY - win.y;
    setDragging({ id: win.id, source: "float", offsetX, offsetY });
  };

  const startDragSnap = (
    evt: React.MouseEvent<HTMLDivElement>,
    nodePath: ("a" | "b")[],
    leafId: string,
    bounds: {
      left: number;
      top: number;
      width: number;
      height: number;
      color: string;
    }
  ) => {
    evt.preventDefault();
    setDragging({
      id: leafId,
      source: "snap",
      nodePath: [...nodePath],
      offsetX: evt.clientX - bounds.left,
      offsetY: evt.clientY - bounds.top,
      color: bounds.color,
      w: bounds.width,
      h: bounds.height,
    });
  };

  useDragHandler({
    dragging,
    setDragging,
    floating,
    setFloating,
    layout,
    setLayout,
    setIndicator,
    undockFromLayout,
    containerRef,
  });

  return (
    <div
      ref={containerRef}
      className="w-screen h-screen relative bg-gray-50 overflow-hidden"
      onMouseDown={() => setIndicator(null)}
    >
      <div className="absolute top-4 left-4 z-40 text-sm text-gray-700">
        Window Tiler — Drag title bars to move / snap. + to add window.
      </div>
      <div className="absolute inset-0 p-12">
        <div className="w-full h-full border border-dashed border-gray-300 bg-white rounded-lg shadow-inner overflow-hidden flex">
          {layout ? (
            <LayoutRenderer
              node={layout}
              onStartDragSnap={startDragSnap}
              onCloseWindow={closeWindow}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No snapped windows — drag windows to screen edges to snap
            </div>
          )}
        </div>
      </div>
      {floating.map((w) => (
        <FloatingWindow
          key={w.id}
          window={w}
          onMouseDown={(e) => startDragFloat(e, w)}
          onBringToFront={() => bringToFront(w.id)}
          onClose={() => closeWindow(w.id)}
        />
      ))}
      <SnapIndicator indicator={indicator} />
      <button
        onClick={addWindow}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-600 text-white text-2xl flex items-center justify-center shadow-lg"
      >
        +
      </button>
    </div>
  );
}
