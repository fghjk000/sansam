import { CategoryListRes } from '@/types/categoryList';
import React, { useCallback, useState } from 'react';
import { userStateAtom } from '@/lib/atom/user';
import { AiOutlineHeart, AiFillHeart } from 'react-icons/ai';
import { useRecoilValue } from 'recoil';
import { addUserWish, deleteUserWish } from '../../my/wishlist/api/userWish';
import { useRouter } from 'next/navigation';
import { AddLikedReq, DeleteLikedReq } from '@/types/userWish';

type CardProps = {
  product: CategoryListRes;
};

export const ProductCard = React.memo(
  function ProductCard({ product }: CardProps) {
    const router = useRouter();
    const user = useRecoilValue(userStateAtom);
    const userId = user?.id;
    const [isWished, setIsWished] = useState(product.wish);
    const [isLoading, setIsLoading] = useState(false);

    const handleDetailPage = useCallback(() => {
      router.push(`/product/${product.productId}`);
    }, [router, product.productId]);

    const handleWish = async () => {
      if (!userId) {
        alert('로그인이 안되어있습니다. 로그인 먼저 해주세요.');
        return;
      }

      if (isLoading) return;
      const next = !isWished;
      setIsLoading(true);
      setIsWished(next);

      try {
        if (next) {
          const payload: AddLikedReq = {
            userId: userId,
            productId: product.productId,
          };
          await addUserWish(payload);
        } else {
          const payload: DeleteLikedReq = {
            deleteWishItemList: [{ userId: userId, productId: product.productId }],
          };
          await deleteUserWish(payload);
        }
      } catch (e) {
        console.error('위시리스트 업데이트 실패', e);
        setIsWished(!next);
        alert('잠시 후 다시 시도해주세요.');
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="relative p-2" onClick={() => handleDetailPage()}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleWish();
          }}
          disabled={isLoading}
          className="absolute top-4 right-4 z-10 text-3xl text-white"
        >
          {isWished ? (
            <AiFillHeart className="text-red-500" />
          ) : (
            <AiOutlineHeart className="text-gray-300" />
          )}
        </button>
        <img
          src={product.url}
          alt={product.productName}
          className="mb-2 h-[350px] w-full object-cover"
        />
        <div className="font-semibold">{product.productName}</div>
        <div className="text-sm text-gray-500">{product.price.toLocaleString('ko-KR')}원</div>
      </div>
    );
  },
  (prev, next) => prev.product === next.product
);
