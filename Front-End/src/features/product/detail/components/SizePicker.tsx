'use client';
import React, { useMemo } from 'react';

type Props = {
  sizes: string[];
  stockMap: Record<string, number>;
  selectedColor: string;
  //selectedSizeSetForColor: Set<string>;
  selectedSizesKey: string;
  onSelectSize: (size: string) => void;
};

export default React.memo(function SizePicker({
  sizes,
  stockMap,
  selectedColor,
  selectedSizesKey,
  onSelectSize,
}: Props) {
  const selectedSet = useMemo(
    () => new Set(selectedSizesKey ? selectedSizesKey.split('|') : []),
    [selectedSizesKey]
  );
  return (
    <div className="mb-4 pt-5">
      <p className="font-semibold">SIZE</p>
      <div className="mt-1 flex gap-2">
        {sizes.map((size) => {
          const stock = stockMap[size] ?? 0;
          const isSelected = selectedSet.has(size);
          return (
            <button
              key={`${selectedColor}-${size}`}
              className={`border px-3 py-1 ${isSelected ? 'bg-black text-white' : ''} ${stock === 0 ? 'cursor-not-allowed opacity-40' : ''}`}
              onClick={() => onSelectSize(size)}
              disabled={stock === 0}
              aria-pressed={isSelected}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
});
