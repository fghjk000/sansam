'use client';
import React, { useState, useCallback } from 'react';
import ReviewList from '@/features/review/components/ReviewList';
import type { SearchReviewListRes } from '@/types/review';

type Props = {
  productId: number;
  reviewCount: number;
  onClickReviewItem: (item: SearchReviewListRes, index: number, all: SearchReviewListRes[]) => void;
};

export default React.memo(function DetailsAndReviews({
  productId,
  reviewCount,
  onClickReviewItem,
}: Props) {
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const toggleReviewsOpen = useCallback(() => {
    setReviewsOpen((v) => !v);
  }, []);

  return (
    <div className="mt-10 space-y-5 text-xl">
      <details className="group">
        <summary className="cursor-pointer list-none font-medium group-open:font-bold">
          + 상세정보
        </summary>
        <div className="mt-1 ml-4"></div>
      </details>
      <details className="group">
        <summary className="cursor-pointer list-none font-medium group-open:font-bold">
          + 사이즈가이드
        </summary>
        <div className="mt-1 ml-4"></div>
      </details>
      <button className="w-full cursor-pointer text-left font-medium" onClick={toggleReviewsOpen}>
        + 리뷰 ({reviewCount})
      </button>
      {reviewsOpen && (
        <div className="mt-1 ml-6">
          <ReviewList productId={productId} onClickItem={onClickReviewItem} />
        </div>
      )}
    </div>
  );
});
