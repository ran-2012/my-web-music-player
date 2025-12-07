import React from 'react';
import { Rnd } from 'react-rnd';
import { useStore } from '../../store/useStore';

interface DraggableWrapperProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  minWidth?: number | string;
  minHeight?: number | string;
  lockAspectRatio?: boolean | number;
}

export const DraggableWrapper: React.FC<DraggableWrapperProps> = ({ 
  id, 
  children, 
  className,
  minWidth = 100,
  minHeight = 100,
  lockAspectRatio = false
}) => {
  const layout = useStore((state) => state.positions[id] || { x: 0, y: 0, width: 'auto', height: 'auto' });
  const updatePosition = useStore((state) => state.updatePosition);
  const isLayoutMode = useStore((state) => state.isLayoutMode);

  const size = {
    width: layout.width || 'auto',
    height: layout.height || 'auto'
  };

  if (lockAspectRatio === 1 && size.width !== 'auto') {
    size.height = size.width;
  }

  return (
    <Rnd
      position={{ x: layout.x, y: layout.y }}
      size={size}
      minWidth={minWidth}
      minHeight={minHeight}
      lockAspectRatio={lockAspectRatio}
      onDrag={(_e, d) => {
        updatePosition(id, { ...layout, x: d.x, y: d.y });
      }}
      onDragStop={(_e, d) => {
        updatePosition(id, { ...layout, x: d.x, y: d.y });
      }}
      onResizeStop={(_e, _direction, ref, _delta, position) => {
        updatePosition(id, {
          x: position.x,
          y: position.y,
          width: ref.style.width,
          height: ref.style.height,
        });
      }}
      disableDragging={!isLayoutMode}
      enableResizing={isLayoutMode}
      className={`${className || ''} ${isLayoutMode ? 'cursor-move border-2 border-dashed border-white/50 rounded-lg' : ''}`}
    >
      <div className="w-full h-full">
        {children}
      </div>
    </Rnd>
  );
};
