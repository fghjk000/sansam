'use client';

import React, { useCallback } from 'react';
import { CartProductCard } from '@/features/order/cart/components/CartProductCard';
import type { CartRes } from '@/types/cart';

type Props = {
  index: number;
  product: CartRes;
  checked: boolean;
  onCheck: (index: number, checked: boolean) => void;
  onDelete: (index: number) => void;
};

export const EachCartRow = React.memo(function CartRow({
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
      <CartProductCard
        product={product}
        checked={checked}
        onCheck={handleCheck}
        onDelete={handleDelete}
      />
      <hr className="border-gray-300" />
    </>
  );
});
