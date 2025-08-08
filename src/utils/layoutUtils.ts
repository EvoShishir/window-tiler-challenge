import { LayoutNode, LayoutLeaf, Indicator } from "../types";

// Helper to find the node under the mouse and its bounds
export const findNodeUnderMouse = (
  node: LayoutNode | null,
  x: number,
  y: number,
  containerRect: DOMRect
): { node: LayoutLeaf | null; path: ("a" | "b")[]; bounds: DOMRect | null } => {
  if (!node) return { node: null, path: [], bounds: null };
  if (node.type === "leaf") {
    const element = document.getElementById(`leaf-${node.id}`);
    if (element) {
      const bounds = element.getBoundingClientRect();
      if (
        x >= bounds.left &&
        x <= bounds.right &&
        y >= bounds.top &&
        y <= bounds.bottom
      ) {
        return { node, path: [], bounds };
      }
    }
    return { node: null, path: [], bounds: null };
  }

  const aResult = findNodeUnderMouse(node.a, x, y, containerRect);
  if (aResult.node) return { ...aResult, path: ["a", ...aResult.path] };

  const bResult = findNodeUnderMouse(node.b, x, y, containerRect);
  if (bResult.node) return { ...bResult, path: ["b", ...bResult.path] };

  return { node: null, path: [], bounds: null };
};

// Helper to insert a new leaf relative to a target node
export const insertNodeRelativeTo = (
  layout: LayoutNode | null,
  targetId: string,
  newLeaf: LayoutLeaf,
  side: "left" | "right" | "top" | "bottom"
): LayoutNode | null => {
  if (!layout) return newLeaf;
  if (layout.type === "leaf") {
    if (layout.id === targetId) {
      const dir = side === "left" || side === "right" ? "row" : "col";
      return side === "left" || side === "top"
        ? { type: "split", dir, a: newLeaf, b: layout }
        : { type: "split", dir, a: layout, b: newLeaf };
    }
    return layout;
  }

  const a = insertNodeRelativeTo(layout.a, targetId, newLeaf, side);
  const b = insertNodeRelativeTo(layout.b, targetId, newLeaf, side);
  if (!a && !b) return null;
  if (!a) return b;
  if (!b) return a;
  return { type: "split", dir: layout.dir, a, b };
};

export const removeFromLayout = (
  node: LayoutNode | null,
  id: string
): LayoutNode | null => {
  if (!node) return null;
  if (node.type === "leaf") {
    if (node.id === id) return null;
    return node;
  }
  const a = removeFromLayout(node.a, id);
  const b = removeFromLayout(node.b, id);
  if (!a && !b) return null;
  if (!a) return b;
  if (!b) return a;
  return { type: "split", dir: node.dir, a, b };
};

export const detectSnapSide = (
  px: number,
  py: number,
  bounds: DOMRect | null,
  vw: number,
  vh: number
): Indicator["side"] | null => {
  if (bounds) {
    const threshold = 30;
    const localX = px - bounds.left;
    const localY = py - bounds.top;

    // Check proximity to all four sides
    const distLeft = localX;
    const distRight = bounds.width - localX;
    const distTop = localY;
    const distBottom = bounds.height - localY;

    const minDist = Math.min(distLeft, distRight, distTop, distBottom);

    if (minDist === distLeft && distLeft <= threshold) return "left";
    else if (minDist === distRight && distRight <= threshold) return "right";
    else if (minDist === distTop && distTop <= threshold) return "top";
    else if (minDist === distBottom && distBottom <= threshold) return "bottom";
  } else {
    // Fall back to screen edge snapping
    const threshold = 30;
    if (px <= threshold) return "left";
    else if (px >= vw - threshold) return "right";
    else if (py <= threshold) return "top";
    else if (py >= vh - threshold) return "bottom";
  }

  return null;
};
