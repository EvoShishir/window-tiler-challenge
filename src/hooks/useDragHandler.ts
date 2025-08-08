import { useEffect } from "react";
import {
  Dragging,
  Indicator,
  WindowType,
  LayoutNode,
  LayoutLeaf,
  LayoutSplit,
} from "../types";
import {
  findNodeUnderMouse,
  detectSnapSide,
  insertNodeRelativeTo,
  removeFromLayout,
} from "../utils/layoutUtils";

interface UseDragHandlerProps {
  dragging: Dragging;
  setDragging: (dragging: Dragging) => void;
  floating: WindowType[];
  setFloating: (floating: WindowType[]) => void;
  layout: LayoutNode | null;
  setLayout: (layout: LayoutNode | null) => void;
  setIndicator: (indicator: Indicator) => void;
  undockFromLayout: (
    nodePath: ("a" | "b")[],
    id: string,
    pos: Omit<WindowType, "z" | "snapped">
  ) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export const useDragHandler = ({
  dragging,
  setDragging,
  floating,
  setFloating,
  layout,
  setLayout,
  setIndicator,
  undockFromLayout,
  containerRef,
}: UseDragHandlerProps) => {
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging || !containerRef.current) return;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const px = e.clientX;
      const py = e.clientY;

      const containerRect = containerRef.current.getBoundingClientRect();
      const relX = px - containerRect.left;
      const relY = py - containerRect.top;

      // Check if mouse is over a snapped window
      const { node, bounds } = findNodeUnderMouse(
        layout,
        px,
        py,
        containerRect
      );
      let side: Indicator["side"] | null = null;

      if (node && bounds) {
        side = detectSnapSide(px, py, bounds, vw, vh);
        if (side) {
          setIndicator({
            side,
            rect: {
              left: bounds.left - containerRect.left,
              top: bounds.top - containerRect.top,
              width: bounds.width,
              height: bounds.height,
            },
          });
        } else {
          setIndicator(null);
        }
      } else {
        // Fall back to screen edge snapping
        side = detectSnapSide(px, py, null, vw, vh);
        if (side) {
          setIndicator({
            side,
            rect: { left: 0, top: 0, width: vw, height: vh },
          });
        } else {
          setIndicator(null);
        }
      }

      if (dragging.source === "float") {
        setFloating((f) =>
          f.map((w) =>
            w.id === dragging.id
              ? { ...w, x: px - dragging.offsetX, y: py - dragging.offsetY }
              : w
          )
        );
      }
    };

    const onUp = (e: MouseEvent) => {
      if (!dragging || !containerRef.current) return;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const px = e.clientX;
      const py = e.clientY;
      const containerRect = containerRef.current.getBoundingClientRect();

      // Find the node under the mouse
      const { node, path, bounds } = findNodeUnderMouse(
        layout,
        px,
        py,
        containerRect
      );
      let side: Indicator["side"] | null = null;

      if (node && bounds) {
        side = detectSnapSide(px, py, bounds, vw, vh);
      } else {
        // Fall back to screen edge snapping
        side = detectSnapSide(px, py, null, vw, vh);
      }

      if (dragging.source === "float") {
        const win = floating.find((x) => x.id === dragging.id);
        if (win && side) {
          const leaf: LayoutLeaf = {
            type: "leaf",
            id: win.id,
            color: win.color,
          };
          if (node && bounds) {
            // Snap relative to the target window
            const newLayout = insertNodeRelativeTo(layout, node.id, leaf, side);
            setLayout(newLayout);
          } else if (!layout) {
            // No existing layout, create a new leaf
            setLayout(leaf);
          } else {
            // Snap to screen edge
            const preferDir =
              side === "left" || side === "right" ? "row" : "col";
            const newRoot: LayoutNode =
              side === "left" || side === "top"
                ? { type: "split", dir: preferDir, a: leaf, b: layout }
                : { type: "split", dir: preferDir, a: layout, b: leaf };
            setLayout(newRoot);
          }
          setFloating((f) => f.filter((x) => x.id !== win.id));
        }
      } else if (dragging.source === "snap") {
        if (side && (node || !layout)) {
          const leafId = dragging.id;
          const removedLayout = removeFromLayout(layout, leafId);
          const leaf: LayoutLeaf = {
            type: "leaf",
            id: leafId,
            color: dragging.color,
          };
          if (node && bounds) {
            // Snap relative to the target window
            const newLayout = insertNodeRelativeTo(
              removedLayout,
              node.id,
              leaf,
              side
            );
            setLayout(newLayout);
          } else if (!removedLayout) {
            setLayout(leaf);
          } else {
            // Snap to screen edge
            const preferDir = (side === "left") | "right" ? "row" : "col";
            const newRoot: LayoutNode =
              side === "left" || side === "top"
                ? { type: "split", dir: preferDir, a: leaf, b: removedLayout }
                : { type: "split", dir: preferDir, a: removedLayout, b: leaf };
            setLayout(newRoot);
          }
        } else {
          // Undock to floating
          const leafId = dragging.id;
          const color = dragging.color || "#ddd";
          const newWin: Omit<WindowType, "z" | "snapped"> = {
            id: leafId,
            color,
            x: e.clientX - dragging.offsetX,
            y: e.clientY - dragging.offsetY,
            w: dragging.w || 320,
            h: dragging.h || 220,
          };
          undockFromLayout(dragging.nodePath, leafId, newWin);
        }
      }

      setDragging(null);
      setIndicator(null);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [
    dragging,
    floating,
    layout,
    setDragging,
    setFloating,
    setLayout,
    setIndicator,
    undockFromLayout,
    containerRef,
  ]);
};
