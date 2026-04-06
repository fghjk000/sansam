`use client`;
import React from 'react';
import { CategoryListRes } from '@/types/categoryList';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

type Props = {
  product: CategoryListRes;
};

export const MainProductCard = React.memo(function MainProductCard({ product }: Props) {
  const router = useRouter();
  const [isWished, setIsWished] = useState(product.wish);

  const handleDetailPage = async () => {
    router.push(`/product/${product.productId}`);
  };

  return (
    <div className="relative p-1" onClick={() => handleDetailPage()}>
      <Image
        src={product.url}
        alt={product.productName}
        className="mb-2 h-[300px] object-cover"
        width={600}
        height={800}
        priority
      />
      <div className="font-semibold">{product.productName}</div>
      <div className="text-sm text-gray-500">{product.price.toLocaleString()}원</div>
    </div>
  );
});
