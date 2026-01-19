import React, { useState, useEffect } from 'react';
import { useDrag } from 'react-dnd';
import { ResizableBox } from 'react-resizable';
import { Trash2, RotateCcw, RotateCw } from 'lucide-react';
import 'react-resizable/css/styles.css';

const ItemTypes = {
  STICKER: 'sticker'
};

export default function DraggableSticker({
  sticker,
  onDelete,
  onUpdate,
  onSelect,
  isSelected,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Local state for smooth resizing
  const [size, setSize] = useState({
    width: sticker.width || 60,
    height: sticker.height || 60
  });

  // Sync local size with props when they change externally (e.g. undo/redo or initial load)
  useEffect(() => {
    setSize({
      width: sticker.width || 60,
      height: sticker.height || 60
    });
  }, [sticker.width, sticker.height]);

  // Handle dragging
  const [{ isDragging }, drag, preview] = useDrag(
    () => ({
      type: ItemTypes.STICKER,
      item: { ...sticker, isPlaced: true },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
      canDrag: () => !isResizing, // disable drag while resizing
    }),
    [sticker, isResizing]
  );

  // Select sticker
  const handleSelect = (e) => {
    e.stopPropagation();
    // e.preventDefault(); // Don't prevent default here to allow other interactions if needed
    onSelect(sticker.id);
  };

  // Delete sticker
  const handleDelete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onDelete(sticker.id);
  };

  // Rotate sticker
  const handleRotate = (angle) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    onUpdate(sticker.id, {
      rotation: ((sticker.rotation || 0) + angle) % 360,
    });
  };

  return (
    <div
      ref={preview}
      className={`pointer-events-auto select-none ${isDragging ? "opacity-50" : ""
        }`}
      style={{
        position: "absolute",
        left: sticker.x || 0,
        top: sticker.y || 0,
        zIndex: 1000 + (sticker.zIndex || 1),
        touchAction: "none",
        width: size.width,   // Use local size
        height: size.height, // Use local size
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleSelect}
    >
      <div className="relative w-full h-full">
        <ResizableBox
          width={size.width}
          height={size.height}
          minConstraints={[30, 30]}
          maxConstraints={[400, 400]} // Increased max size
          onResizeStart={() => setIsResizing(true)}
          onResize={(e, { size: newSize }) => {
            setSize(newSize); // Update local state immediately
          }}
          onResizeStop={(e, { size: finalSize }) => {
            setIsResizing(false);
            onUpdate(sticker.id, { width: finalSize.width, height: finalSize.height });
          }}
          resizeHandles={["se", "sw", "ne", "nw"]} // Enable all corners
          handle={(h, ref) => (
            <span
              className={`absolute w-3 h-3 bg-indigo-500 rounded-full z-50 ${isSelected || isHovered ? 'opacity-100' : 'opacity-0'
                }`}
              style={{
                cursor: `${h}-resize`,
                bottom: h.includes('s') ? -4 : 'auto',
                top: h.includes('n') ? -4 : 'auto',
                right: h.includes('e') ? -4 : 'auto',
                left: h.includes('w') ? -4 : 'auto',
              }}
              ref={ref}
            />
          )}
        >
          <div
            ref={drag}
            className={`w-full h-full cursor-move ${isSelected ? "ring-2 ring-indigo-500 ring-offset-1 rounded" : ""
              }`}
          >
            <img
              src={sticker.src}
              alt={sticker.name}
              className="w-full h-full object-contain pointer-events-none select-none"
              style={{
                transform: `rotate(${sticker.rotation || 0}deg)`,
                filter: isDragging ? "brightness(0.8)" : "none",
                transition: isResizing ? "none" : "transform 0.2s ease", // Disable transition during resize for performance
              }}
              draggable={false}
            />
          </div>
        </ResizableBox>

        {/* Floating Controls — rotate & delete */}
        {(isHovered || isSelected) && !isDragging && !isResizing && (
          <div
            className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex space-x-2 bg-white/90 backdrop-blur rounded px-2 py-1 shadow-sm border border-gray-200 z-[10002]"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Delete button */}
            <button
              onClick={handleDelete}
              className="text-red-500 hover:bg-red-50 rounded p-1"
              title="Delete Sticker"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="w-px bg-gray-300 mx-1"></div>

            {/* Rotate buttons */}
            <button
              onClick={handleRotate(-45)}
              className="text-gray-600 hover:bg-gray-100 rounded p-1"
              title="Rotate Left"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleRotate(45)}
              className="text-gray-600 hover:bg-gray-100 rounded p-1"
              title="Rotate Right"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
