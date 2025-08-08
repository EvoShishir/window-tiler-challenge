import React from "react";
import { LayoutNode } from "../types";
import { LeafPanel } from "./LeafPanel";

interface LayoutRendererProps {
  node: LayoutNode | null;
  path?: ("a" | "b")[];
  onStartDragSnap: (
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
  ) => void;
  onCloseWindow: (id: string) => void;
}

export const LayoutRenderer: React.FC<LayoutRendererProps> = ({
  node,
  path = [],
  onStartDragSnap,
  onCloseWindow,
}) => {
  if (!node) return null;

  if (node.type === "leaf") {
    return (
      <div
        className="relative flex-1 border border-gray-200 overflow-hidden"
        key={node.id}
        id={`leaf-${node.id}`}
      >
        <LeafPanel
          id={node.id}
          path={path}
          color={node.color}
          onMouseDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onStartDragSnap(e, path, node.id, {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              color: node.color,
            });
          }}
          onClose={() => onCloseWindow(node.id)}
        />
      </div>
    );
  }

  const isRow = node.dir === "row";
  return (
    <div className={`flex ${isRow ? "flex-row" : "flex-col"} flex-1`}>
      <LayoutRenderer
        node={node.a}
        path={[...path, "a"]}
        onStartDragSnap={onStartDragSnap}
        onCloseWindow={onCloseWindow}
      />
      <LayoutRenderer
        node={node.b}
        path={[...path, "b"]}
        onStartDragSnap={onStartDragSnap}
        onCloseWindow={onCloseWindow}
      />
    </div>
  );
};
