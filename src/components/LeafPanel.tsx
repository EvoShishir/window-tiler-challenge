import React, { useRef } from "react";

interface LeafPanelProps {
  id: string;
  path: ("a" | "b")[];
  color: string;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  onClose: () => void;
}

export const LeafPanel: React.FC<LeafPanelProps> = ({
  id,
  path,
  color,
  onMouseDown,
  onClose,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div ref={ref} className="w-full h-full flex flex-col bg-white">
      <div
        onMouseDown={onMouseDown}
        className="flex items-center justify-between p-2 cursor-move select-none bg-gray-800 text-white"
      >
        <div className="text-sm">{id}</div>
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
      <div
        className="flex-1 p-4"
        style={{ background: `linear-gradient(180deg, ${color}, #fff)` }}
      >
        <div>Snapped window: {id}</div>
      </div>
    </div>
  );
};
