import React from "react";
import { Indicator } from "../types";

interface SnapIndicatorProps {
  indicator: Indicator;
}

export const SnapIndicator: React.FC<SnapIndicatorProps> = ({ indicator }) => {
  if (!indicator) return null;

  return (
    <div
      className="pointer-events-none absolute z-30"
      style={{
        left: indicator.rect.left,
        top: indicator.rect.top,
        width: indicator.rect.width,
        height: indicator.rect.height,
      }}
    >
      <div
        className={`absolute ${
          indicator.side === "left"
            ? "left-0 top-0 bottom-0 w-1/2"
            : indicator.side === "right"
            ? "right-0 top-0 bottom-0 w-1/2"
            : indicator.side === "top"
            ? "top-0 left-0 right-0 h-1/2"
            : "bottom-0 left-0 right-0 h-1/2"
        }`}
        style={{ background: "rgba(59,130,246,0.12)" }}
      ></div>
    </div>
  );
};
