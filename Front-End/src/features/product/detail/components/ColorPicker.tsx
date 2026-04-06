'use client';
import React from 'react';

type Props = {
  colors: string[];
  selected: string;
  onSelect: (c: string) => void;
};

export default React.memo(function ColorPicker({ colors, selected, onSelect }: Props) {
  return (
    <div className="mb-4 pt-5">
      <p className="font-semibold">COLOR: {selected}</p>
      <div className="mt-1 flex gap-3">
        {colors.map((color) => (
          <button
            key={color}
            className={`h-10 w-10 ${selected === color ? 'border-4 border-blue-700' : 'border'}`}
            style={{ backgroundColor: color.toLowerCase() }}
            onClick={() => onSelect(color)}
            aria-label={`color-${color}`}
          />
        ))}
      </div>
    </div>
  );
});
