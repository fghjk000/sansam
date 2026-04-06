'use client';
import React from 'react';

type Item = { color: string; size: string; quantity: number };

type Props = {
  items: Item[];
  productName: string;
  stockMap: Record<string, number>;
  onChangeQty: (color: string, size: string, delta: number) => void;
  onRemove: (color: string, size: string) => void;
};

export default React.memo(function SelectedList({
  items,
  productName,
  stockMap,
  onChangeQty,
  onRemove,
}: Props) {
  if (items.length === 0) return null;
  return (
    <>
      <div className="mb-6 pt-5">
        <hr className="my-4 border-gray-300" />
        <ul className="mt-2 space-y-2">
          {items.map(({ color, size, quantity }) => {
            const max = stockMap[size] ?? 0;
            return (
              <li
                key={`${color}-${size}`}
                className="flex items-center justify-between rounded p-2"
              >
                <div className="w-full">
                  <p>{productName}</p>
                  <p>
                    - {color} / {size}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-2xl">
                      <button onClick={() => onChangeQty(color, size, -1)} className="h-16 w-16">
                        -
                      </button>
                      <span>{quantity}</span>
                      <button
                        onClick={() => onChangeQty(color, size, 1)}
                        className="h-16 w-16"
                        disabled={quantity >= max}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="text-2xl text-gray-500 hover:text-red-600"
                      onClick={() => onRemove(color, size)}
                      aria-label="remove-selected"
                    >
                      X
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <hr className="my-4 border-gray-300" />
    </>
  );
});
