'use client';
import React from 'react';
import { AiOutlineHeart, AiFillHeart } from 'react-icons/ai';

export const ProductName = React.memo(function ProductName({ name }: { name: string }) {
  return <h1 className="text-2xl font-semibold">{name}</h1>;
});

export const ProductPrice = React.memo(function ProductPrice({ price }: { price: number }) {
  return <p className="mb-4 text-[#c4a75a]">{price.toLocaleString('ko-KR')}원</p>;
});

export const WishButton = React.memo(function WishButton({
  wish,
  onToggle,
}: {
  wish: boolean;
  onToggle: () => void;
}) {
  return (
    <button onClick={onToggle} aria-label="위시 토글">
      {wish ? (
        <AiFillHeart className="text-2xl text-red-500" />
      ) : (
        <AiOutlineHeart className="text-2xl text-gray-300" />
      )}
    </button>
  );
});
