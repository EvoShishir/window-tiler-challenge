export type WindowType = {
  id: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  snapped: boolean;
};

export type LayoutLeaf = {
  type: "leaf";
  id: string;
  color: string;
};

export type LayoutSplit = {
  type: "split";
  dir: "row" | "col";
  a: LayoutNode;
  b: LayoutNode;
};

export type LayoutNode = LayoutLeaf | LayoutSplit;

export type DraggingFloat = {
  id: string;
  source: "float";
  offsetX: number;
  offsetY: number;
};

export type DraggingSnap = {
  id: string;
  source: "snap";
  nodePath: ("a" | "b")[];
  offsetX: number;
  offsetY: number;
  color: string;
  w: number;
  h: number;
};

export type Dragging = DraggingFloat | DraggingSnap | null;

export type Indicator = {
  side: "left" | "right" | "top" | "bottom";
  rect: { left: number; top: number; width: number; height: number };
} | null;
