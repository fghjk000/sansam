'use client';
import React from 'react';

export default React.memo(function TotalAmount({ total }: { total: number }) {
  return (
    <div className="mt-4 flex items-center justify-between text-lg font-semibold">
      <span>Total</span>
      <span>{total.toLocaleString()}원</span>
    </div>
  );
});
