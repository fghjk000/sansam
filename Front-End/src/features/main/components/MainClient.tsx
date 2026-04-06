'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRecoilValue } from 'recoil';
import { FiChevronRight, FiChevronLeft } from 'react-icons/fi';
import { userStateAtom } from '@/lib/atom/user';
import { getRecommendedItems, getMostLikedItems } from '../api/mainProduct';
import type { CategoryListRes } from '@/types/categoryList';
import { MainProductCard } from './MainProductCard';

const VISIBLE = 5;
const MemoCard = React.memo(MainProductCard);

export default function MainClient() {
  const userId = useRecoilValue(userStateAtom)?.id;
  const [recommend, setRecommend] = useState<CategoryListRes[]>([]);
  const [like, setLike] = useState<CategoryListRes[]>([]);

  useEffect(() => {
    let connect = true;
    (async () => {
      try {
        const [a, b] = await Promise.all([getRecommendedItems(), getMostLikedItems()]);
        if (!connect) return;
        setRecommend(a);
        setLike(b);
      } catch (e) {
        console.error('상품정보 가져오기 실패', e);
      }
    })();
    return () => {
      connect = false;
    };
  }, [userId]);

  return (
    <div className="mt-10 space-y-25">
      <ItemSection title="Recommended items" items={recommend} />
      <ItemSection title="Most Liked Items" items={like} />
    </div>
  );
}

function ItemSection({ title, items }: { title: string; items: CategoryListRes[] }) {
  const [idx, setIdx] = useState(0);
  const maxIdx = Math.max(items.length - VISIBLE, 0);
  const visible = useMemo(() => items.slice(idx, idx + VISIBLE), [items, idx]);

  return (
    <section className="mt-40 space-y-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="flex items-center justify-center">
        <button
          className={`pr-4 text-5xl ${idx === 0 ? 'cursor-default text-gray-700' : 'text-white'}`}
          onClick={() => setIdx(Math.max(idx - 1, 0))}
          disabled={idx === 0}
          aria-label="prev"
        >
          <FiChevronLeft />
        </button>
        <div className="flex flex-row space-x-6">
          {visible.map((item) => (
            <MemoCard key={item.productId} product={item} />
          ))}
        </div>
        <button
          className={`pr-4 text-5xl ${idx === maxIdx ? 'cursor-default text-gray-700' : 'text-white'}`}
          onClick={() => setIdx(Math.min(idx + 1, maxIdx))}
          disabled={idx === maxIdx}
          aria-label="next"
        >
          <FiChevronRight />
        </button>
      </div>
    </section>
  );
}
