'use client';
import React from 'react';

type Props = {
  onBuyNow: () => void;
  onAddToCart: () => void;
  loading: boolean;
};

export default React.memo(function ActionButtons({ onBuyNow, onAddToCart, loading }: Props) {
  return (
    <div className="mt-8 flex flex-col space-y-5">
      <button
        className="w-full rounded border py-2 text-white"
        onClick={onBuyNow}
        disabled={loading}
      >
        Buy Now
      </button>
      <button
        className="w-full rounded border py-2 text-white"
        onClick={onAddToCart}
        disabled={loading}
      >
        Add to Cart
      </button>
    </div>
  );
});
