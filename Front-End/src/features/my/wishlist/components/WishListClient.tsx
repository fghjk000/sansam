'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { getUserWish, deleteUserWish } from '@/features/my/wishlist/api/userWish';
import { useRecoilValue } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import { WishRes, EachItem, DeleteLikedReq } from '@/types/userWish';
import { useRouter } from 'next/navigation';
import { EachWishRow } from './EachWishRow';

export default function WishListClient() {
  const user = useRecoilValue(userStateAtom);
  const userId = user?.id;
  const router = useRouter();

  const [wishList, setWishList] = useState<WishRes[]>([]);
  const [checkList, setCheckedList] = useState<boolean[]>([]);

  const isAllChecked = React.useMemo(
    () => checkList.length > 0 && checkList.every(Boolean),
    [checkList]
  );

  const hasAnyChecked = React.useMemo(() => checkList.some(Boolean), [checkList]);

  const fetchWishList = useCallback(async (userId: number) => {
    const data = await getUserWish(userId, 0, 10);
    setWishList(data.content);
    setCheckedList(new Array(data.content.length).fill(false));
  }, []);

  useEffect(() => {
    if (!userId) {
      router.replace('/');
      return;
    }
    fetchWishList(Number(userId)).catch((e) => {
      console.error('위시리스트 가져오기 실패', e);
      alert('위시리스트 가져오기 실패');
    });
  }, [userId, router, fetchWishList]);

  const handleCheck = useCallback((index: number, checked: boolean) => {
    setCheckedList((prev) => {
      if (prev[index] === checked) return prev;
      const next = [...prev];
      next[index] = checked;
      return next;
    });
  }, []);

  const handleCheckedAll = useCallback(
    (checked: boolean) => {
      setCheckedList(new Array(wishList.length).fill(checked));
    },
    [wishList.length]
  );

  const handleDeleteChecked = useCallback(async () => {
    const deleteList: EachItem[] = wishList
      .filter((_, i) => checkList[i])
      .map((item) => ({
        userId: Number(userId),
        productId: item.productId,
      }));

    if (deleteList.length === 0) return;

    const payload: DeleteLikedReq = { deleteWishItemList: deleteList };

    try {
      await deleteUserWish(payload);
      const remain = wishList.filter((_, i) => !checkList[i]);
      setWishList(remain);
      setCheckedList(new Array(remain.length).fill(false));
    } catch (error) {
      console.error('선택 삭제 실패:', error);
      alert('선택삭제 실패');
    }
  }, [wishList, checkList, userId]);

  const handleDeleteOne = useCallback(
    async (index: number) => {
      const pid = wishList[index].productId;
      if (pid == null) return;

      const payload: DeleteLikedReq = {
        deleteWishItemList: [
          {
            userId: Number(userId),
            productId: pid,
          },
        ],
      };
      try {
        await deleteUserWish(payload);
        const remain = wishList.filter((_, i) => i !== index);
        setWishList(remain);
        const newChecked = checkList.filter((_, i) => i !== index);
        setCheckedList(newChecked);
      } catch (error) {
        console.error('개별 삭제 실패:', error);
        alert('개별삭제 실패');
      }
    },
    [wishList, userId]
  );

  return (
    <div className="flex flex-col items-center">
      <p className="flex pb-15 text-3xl">나의 위시리스트</p>

      {wishList.length === 0 ? (
        <p className="text-center text-3xl text-gray-500">위시 내역이 없습니다.</p>
      ) : (
        <>
          <div className="mt-3 flex w-4/5 justify-between space-x-5 border-b p-3 px-5">
            <div className="flex items-center space-x-2 text-xl">
              <input
                type="checkbox"
                checked={isAllChecked}
                onChange={(e) => handleCheckedAll(e.target.checked)}
                className="h-5 w-5"
              />
              <span>전체선택</span>
            </div>
            <div>
              <button
                className={`border px-4 py-1 ${hasAnyChecked ? '' : 'cursor-not-allowed opacity-50'}`}
                onClick={handleDeleteChecked}
                disabled={!hasAnyChecked}
              >
                선택삭제
              </button>
            </div>
          </div>

          <div className="w-4/5">
            {wishList.map((val, i) => (
              <EachWishRow
                key={val.productId ?? i}
                index={i}
                product={val}
                checked={!!checkList[i]}
                onCheck={handleCheck}
                onDelete={handleDeleteOne}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
