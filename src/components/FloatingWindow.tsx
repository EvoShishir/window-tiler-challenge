import React from "react";
import { WindowType } from "../types";

interface FloatingWindowProps {
  window: WindowType;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  onBringToFront: () => void;
  onClose: () => void;
}

export const FloatingWindow: React.FC<FloatingWindowProps> = ({
  window,
  onMouseDown,
  onBringToFront,
  onClose,
}) => {
  return (
    <div
      style={{
        left: window.x,
        top: window.y,
        width: window.w,
        height: window.h,
        zIndex: window.z,
      }}
      className="fixed rounded shadow-lg border"
      onMouseDown={onBringToFront}
    >
      <div
        onMouseDown={onMouseDown}
        className="bg-gray-800 text-white p-2 flex justify-between items-center cursor-move select-none"
      >
        <div className="text-sm">{window.id}</div>
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-6 h-6 rounded-full bg-red-500 text-white text-xs"
          >
            ×
          </button>
        </div>
      </div>
      <div
        className="p-4 h-full"
        style={{ background: `linear-gradient(180deg, ${window.color}, #fff)` }}
      >
        <div>Floating: {window.id}</div>
      </div>
    </div>
  );
};
