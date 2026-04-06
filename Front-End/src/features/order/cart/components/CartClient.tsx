'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRecoilValue } from 'recoil';
import { useSetRecoilState } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import { StepHeader } from '@/features/order/components/StepHeader';
import { CartRes } from '@/types/cart';
import { getUserCart, deleteUserCart } from '@/features/order/cart/api/cart';
import { CartProductCard } from '@/features/order/cart/components/CartProductCard';
import { useRouter } from 'next/navigation';
import { saveOrder } from '@/features/order/pay/api/order';
import { EachCartRow } from './EachCartLow';

export default function CartClient() {
  const router = useRouter();
  const userId = useRecoilValue(userStateAtom)?.id;

  const [cartList, setCartList] = useState<CartRes[]>([]);
  const [checkList, setCheckedList] = useState<boolean[]>([]);

  const isAllChecked = useMemo(() => checkList.length > 0 && checkList.every(Boolean), [checkList]);
  const hasAnyChecked = useMemo(() => checkList.some(Boolean), [checkList]);

  const getTotalPrice = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < cartList.length; i++) {
      if (checkList[i]) {
        sum += cartList[i].searchListResponse.price * cartList[i].quantity;
      }
    }
    return sum;
  }, [cartList, checkList]);

  useEffect(() => {
    if (!userId) return;
    const fetchCart = async () => {
      try {
        const data = await getUserCart(String(userId));
        const items: CartRes[] = data.content || [];
        setCartList(items);
        setCheckedList(new Array(items.length).fill(false));
      } catch (e) {
        console.error('장바구니 조회 실패', e);
        alert('장바구니 조회 실패');
      }
    };
    fetchCart();
  }, [userId]);

  const handleCheck = useCallback((index: number, checked: boolean) => {
    setCheckedList((prev) => {
      const next = [...prev];
      next[index] = checked;
      return next;
    });
  }, []);

  const handleCheckAll = useCallback(
    (checked: boolean) => {
      setCheckedList(new Array(cartList.length).fill(checked));
    },
    [cartList.length]
  );

  const handleDeleteChecked = useCallback(async () => {
    if (!userId) return;
    const deleteItems = cartList
      .filter((_, idx) => checkList[idx])
      .map((item) => ({
        productId: item.searchListResponse.productId,
        color: item.color,
        size: item.size,
      }));

    if (deleteItems.length === 0) {
      alert('선택된 상품이 없습니다.');
      return;
    }

    try {
      await deleteUserCart({
        userId: Number(userId),
        deleteCartItems: deleteItems,
      });
      const remain = cartList.filter((_, idx) => !checkList[idx]);
      setCartList(remain);
      setCheckedList(new Array(remain.length).fill(false));
    } catch (e) {
      console.error('선택 삭제 실패:', e);
      alert('선택 삭제에 실패했습니다.');
    }
  }, [cartList, checkList, userId]);

  const handleDeleteOne = useCallback(
    async (index: number) => {
      if (!userId) return;
      const item = cartList[index];
      try {
        await deleteUserCart({
          userId: Number(userId),
          deleteCartItems: [
            {
              productId: item.searchListResponse.productId,
              color: item.color,
              size: item.size,
            },
          ],
        });
        const remain = cartList.filter((_, i) => i !== index);
        setCartList(remain);
        const newChecked = checkList.filter((_, i) => i !== index);
        setCheckedList(newChecked);
      } catch (e) {
        console.error('삭제 실패:', e);
        alert('삭제에 실패했습니다.');
      }
    },
    [cartList, userId]
  );

  const orderAllProducts = useCallback(async () => {
    if (!userId) return;
    const items = cartList.map((item) => ({
      productId: item.searchListResponse.productId,
      productPrice: item.searchListResponse.price,
      productSize: item.size,
      productColor: item.color,
      quantity: item.quantity,
    }));
    try {
      const res = await saveOrder({ userId, items });
      //const res = await saveOrder({ userId, items: mockItem });
      sessionStorage.setItem(`order:${res.orderNumber}`, JSON.stringify(res));
      router.push(`/order/orderform?orderNumber=${res.orderNumber}&totalAmount=${res.totalAmount}`);
    } catch (e) {
      console.error(e);
    }
  }, [cartList, router, userId]);

  const orderSelectedProducts = useCallback(async () => {
    if (!userId) return;
    const selectedItems = cartList
      .filter((_, i) => checkList[i])
      .map((item) => ({
        productId: item.searchListResponse.productId,
        productPrice: item.searchListResponse.price,
        productSize: item.size,
        productColor: item.color,
        quantity: item.quantity,
      }));

    if (selectedItems.length === 0) {
      alert('선택된 상품이 없습니다.');
      return;
    }
    try {
      const res = await saveOrder({ userId, items: selectedItems });
      sessionStorage.setItem(`order:${res.orderNumber}`, JSON.stringify(res));
      router.push(`/order/orderform?orderNumber=${res.orderNumber}&totalAmount=${res.totalAmount}`);
    } catch (e) {
      console.error(e);
      alert('주문에 실패했습니다.');
    }
  }, [cartList, checkList, router, userId]);

  return (
    <div className="flex w-full max-w-7xl px-8">
      <div className="w-2/3 overflow-y-auto pr-6">
        {cartList.length === 0 ? (
          <p className="pt-15 pl-50 text-center text-3xl text-gray-500">
            장바구니 상품이 없습니다.
          </p>
        ) : (
          <>
            <div className="mb-2 flex items-center space-x-2 border-b pb-4">
              <input
                type="checkbox"
                checked={isAllChecked}
                onChange={(e) => handleCheckAll(e.target.checked)}
                className="h-5 w-5"
              />
              <span>전체 선택</span>
              <button
                className={`ml-auto border px-4 py-1 ${hasAnyChecked ? '' : 'cursor-not-allowed opacity-50'}`}
                disabled={!hasAnyChecked}
                onClick={() => handleDeleteChecked()}
              >
                선택 삭제
              </button>
            </div>
            <div>
              {cartList.map((item, i) => {
                return (
                  <EachCartRow
                    index={i}
                    product={item}
                    checked={!!checkList[i]}
                    onCheck={handleCheck}
                    onDelete={handleDeleteOne}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="sticky top-32 w-1/3 border p-5">
        <div className="mb-2 flex justify-between">
          <span>총 상품금액</span>
          <span>{getTotalPrice.toLocaleString()}원</span>
        </div>
        <div className="mb-2 flex justify-between">
          <span>총 배송비</span>
          <span>0원</span>
        </div>
        <div className="mt-4 flex justify-between text-lg font-bold text-orange-500">
          <span>결제 예정 금액</span>
          <span>{getTotalPrice.toLocaleString()}원</span>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button className="border py-2" onClick={orderAllProducts}>
            전체 상품 주문하기
          </button>
          <button className="border py-2" onClick={orderSelectedProducts}>
            선택 상품 주문하기
          </button>
        </div>
      </div>
    </div>
  );
}
