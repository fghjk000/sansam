'use client';
import React from 'react';
import OrderedCard from '@/features/order/components/EachOrderedCard';
import type { OrderedRes } from '@/types/order';

type Props = {
  order: OrderedRes;
  onCancel: (order: OrderedRes) => void;
  onWriteReview: (order: OrderedRes, itemIndex: number) => void;
};

export const EachOrderedRow = React.memo(function EachOrderedRow({
  order,
  onCancel,
  onWriteReview,
}: Props) {
  return <OrderedCard order={order} onCancel={onCancel} onWriteReview={onWriteReview} />;
}, areEqual);

function areEqual(prev: Props, next: Props) {
  return (
    prev.order === next.order &&
    prev.onCancel === next.onCancel &&
    prev.onWriteReview === next.onWriteReview
  );
}
