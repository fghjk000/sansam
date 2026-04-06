'use client';
import React from 'react';
import Image from 'next/image';
import { WishRes } from '@/types/userWish';
import { useRouter } from 'next/navigation';

type Props = {
  product: WishRes;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onDelete: () => void;
};

export const WishProductCard = ({ product, checked, onCheck, onDelete }: Props) => {
  const router = useRouter();

  const handleDetailPage = async () => {
    router.push(`/product/${product.productId}`);
  };
  return (
    <div className="flex flex-row items-start justify-between gap-5 p-5">
      <div className="flex flex-row items-start gap-5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheck(e.target.checked)}
          className="h-5 w-5"
        />
        <div className="flex flex-row gap-4">
          <Image
            src={product.url}
            alt={product.productName}
            width={150}
            height={150}
            className=""
            onClick={() => handleDetailPage()}
          />
          <div className="">
            <p>{product.productName}</p>
          </div>
        </div>
      </div>
      <div className="border px-10 py-2 text-lg" onClick={onDelete}>
        <button>삭제</button>
      </div>
    </div>
  );
};
