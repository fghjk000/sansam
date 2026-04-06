'use client';
import React, { useCallback } from 'react';
import { WishProductCard } from '@/features/my/wishlist/components/WishProductCard';
import type { WishRes } from '@/types/userWish';

type Props = {
  index: number;
  product: WishRes;
  checked: boolean;
  onCheck: (index: number, checked: boolean) => void;
  onDelete: (index: number) => void;
};

export const EachWishRow = React.memo(function EachWishLow({
  index,
  product,
  checked,
  onCheck,
  onDelete,
}: Props) {
  const handleCheck = useCallback((i: boolean) => onCheck(index, i), [onCheck, index]);
  const handleDelete = useCallback(() => onDelete(index), [onDelete, index]);

  return (
    <>
      <WishProductCard
        product={product}
        checked={checked}
        onCheck={handleCheck}
        onDelete={handleDelete}
      />
      <hr className="w-full border-t border-gray-300" />
    </>
  );
});
