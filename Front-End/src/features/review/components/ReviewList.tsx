'use client';

import { useEffect, useRef, useState } from 'react';
import { fetchProductReviews } from '../api/review';
import { SearchReviewListRes } from '@/types/review';

type Props = {
  productId: number;
  onClickItem: (item: SearchReviewListRes, index: number, all: SearchReviewListRes[]) => void;
};

function StarRating({ value }: { value: number }) {
  const v = clamp(Math.round(Number(value) || 0), 0, 5);
  return (
    <div className="flex items-center gap-0.5" aria-label={`별점 ${v}점`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < v;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={`h-4 w-4 ${filled ? 'fill-yellow-400 stroke-yellow-400' : 'fill-gray-200 stroke-gray-300'}`}
          >
            <path
              strokeWidth="1"
              d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.786 1.401 8.164L12 18.896l-7.335 3.864 1.401-8.164L.132 9.21l8.2-1.192L12 .587z"
            />
          </svg>
        );
      })}
      <span className="ml-1 text-xs text-gray-600">{v}</span>
    </div>
  );
}

function Avatar({ name }: { name?: string }) {
  const initial = (name?.trim()?.[0] ?? 'U').toUpperCase();
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 ring-1 ring-black/10">
      {initial}
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="rounded-lg border border-black/10 p-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
              <div className="space-y-1">
                <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-16 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="mt-3 h-3 w-full animate-pulse rounded bg-gray-200" />
        </li>
      ))}
    </ul>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export default function ReviewList({ productId, onClickItem }: Props) {
  const [items, setItems] = useState<SearchReviewListRes[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const load = async () => {
    try {
      setError(null);
      const data = await fetchProductReviews(productId);
      setItems(data ?? []);
    } catch (e) {
      console.error(e);
      setError('리뷰를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      setItems([]);
    }
  };

  useEffect(() => {
    load();
  }, [productId]);

  if (!items) return <SkeletonList />;

  if (error) return <div className="p-3 text-sm text-red-400">{error}</div>;

  const photoReviews = items.filter((r) => !!r.url);
  const photoCount = photoReviews.length;
  const first3 = photoReviews.slice(0, 3);
  const more = Math.max(0, photoCount - 3);

  const scrollToList = () => {
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (items.length === 0) {
    return <div className="p-3 text-sm text-gray-500">아직 리뷰가 없어요.</div>;
  }

  return (
    <div className="space-y-4">
      {photoCount > 0 && (
        <div className="flex gap-2">
          {first3.map((r, i) => (
            <button
              key={`thumb-${i}`}
              className="relative h-20 w-20 overflow-hidden border-white bg-gray-100 ring-1 ring-black/10"
              onClick={() => onClickItem(r, i, items!)}
              aria-label="리뷰 이미지 보기"
            >
              <img src={r.url!} alt="" className="h-full w-full border-white object-cover" />
            </button>
          ))}

          {more > 0 && (
            <button
              onClick={scrollToList}
              className="relative h-20 w-20 overflow-hidden rounded-md bg-gray-100 ring-1 ring-black/10"
              aria-label="리뷰 더보기"
            >
              {photoReviews[3]?.url && (
                <img
                  src={photoReviews[3].url!}
                  alt=""
                  className="h-full w-full object-cover opacity-60"
                />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white">
                <span className="text-sm font-semibold">+{more}</span>
                <span className="text-[11px] opacity-90">더보기</span>
              </div>
            </button>
          )}
        </div>
      )}

      <ul ref={listRef} className="space-y-3">
        {items.map((r, idx) => (
          <li
            key={idx}
            className="cursor-pointer rounded-sm border border-white p-3 shadow-sm transition-colors hover:bg-white/30"
            onClick={() => onClickItem(r, idx, items!)}
          >
            <div className="t flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={r.userName} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-white">{r.userName}</div>
                  <StarRating value={r.rating} />
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-start gap-3 pl-12">
              {/* {r.url && (
                                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md ring-1 ring-black/10 bg-gray-100">
                                    <img src={r.url} alt="review" className="h-full w-full object-cover" />
                                </div>
                            )} */}
              <p className="line-clamp-2 flex-1 text-sm leading-6 font-semibold text-white">
                {r.message}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
