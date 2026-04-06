'use client';

import { useEffect, useState } from 'react';
import { SearchReviewListRes } from '@/types/review';

type Props = {
  open: boolean;
  items?: SearchReviewListRes[] | null;
  index: number;
  onClose: () => void;
  onIndexChange?: (i: number) => void;
  loop?: boolean;
};

function StarRating({ value, variant }: { value: number; variant?: 'onDark' | 'default' }) {
  const v = clamp(Math.round(Number(value) || 0), 0, 5);
  const filled =
    variant === 'onDark'
      ? 'fill-yellow-300 stroke-yellow-300'
      : 'fill-yellow-400 stroke-yellow-400';
  const empty =
    variant === 'onDark' ? 'fill-white/20 stroke-white/30' : 'fill-gray-200 stroke-gray-300';
  return (
    <div className="flex items-center gap-0.5" aria-label={`별점 ${v}점`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={`h-4 w-4 ${i < v ? filled : empty}`}>
          <path
            strokeWidth="1"
            d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.786 1.401 8.164L12 18.896l-7.335 3.864 1.401-8.164L.132 9.21l8.2-1.192L12 .587z"
          />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ name }: { name?: string }) {
  const initial = (name?.trim()?.[0] ?? 'U').toUpperCase();
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-semibold text-white ring-1 ring-white/30">
      {initial}
    </div>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export default function ReviewDetailModal({
  open,
  items: _items,
  index,
  onClose,
  onIndexChange,
  loop = false,
}: Props) {
  const items = _items ?? [];
  const itemsLen = items.length;

  const safeStart = clamp(index, 0, Math.max(0, itemsLen - 1));
  const [i, setI] = useState(safeStart);

  useEffect(() => {
    setI(clamp(index, 0, Math.max(0, itemsLen - 1)));
  }, [index, itemsLen, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, i, itemsLen]);

  useEffect(() => {
    onIndexChange?.(i);
  }, [i, onIndexChange]);

  if (!open || itemsLen === 0) return null;
  const item = items[i];

  const prev = () => {
    if (i > 0) setI(i - 1);
    else if (loop && itemsLen > 0) setI(itemsLen - 1);
  };
  const next = () => {
    if (i < itemsLen - 1) setI(i + 1);
    else if (loop && itemsLen > 0) setI(0);
  };

  //
  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/90 text-white"
      role="dialog"
      aria-modal
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-4xl opacity-80 hover:opacity-100"
        aria-label="닫기"
      >
        ×
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        disabled={!loop && i === 0}
        className="absolute top-1/2 left-6 h-10 w-10 -translate-y-1/2 rounded-full bg-white/80 text-black shadow disabled:opacity-40"
        aria-label="이전"
      >
        ‹
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        disabled={!loop && i === itemsLen - 1}
        className="absolute top-1/2 right-6 h-10 w-10 -translate-y-1/2 rounded-full bg-white/80 text-black shadow disabled:opacity-40"
        aria-label="다음"
      >
        ›
      </button>

      <div
        className="mx-auto flex h-full max-w-5xl flex-col items-stretch justify-center gap-4 px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <Avatar name={item?.userName} />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{item?.userName}</div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-white/80">
              <StarRating value={item?.rating ?? 0} variant="onDark" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          {item?.url ? (
            <img
              src={item.url}
              alt="review"
              draggable={false}
              className="max-h-[70vh] w-auto object-contain"
            />
          ) : (
            <div className="flex h-[60vh] w-full items-center justify-center rounded-xl bg-white/10">
              <span className="text-sm text-white/70">이미지 없음</span>
            </div>
          )}
        </div>

        {/* 인덱스 표시 */}
        <div className="mx-auto rounded-full bg-white/15 px-2 py-0.5 text-xs">
          {itemsLen > 0 ? `${i + 1} / ${itemsLen}` : null}
        </div>
      </div>
    </div>
  );
}

// function formatDate(d?: string | number | Date) {
//     try { return new Date(d ?? Date.now()).toLocaleDateString('ko-KR', { year: '2-digit', month: '2-digit', day: '2-digit' }); }
//     catch { return ''; }
// }
