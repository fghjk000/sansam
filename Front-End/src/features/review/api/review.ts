import { AddReviewReq, SearchReviewListRes } from '@/types/review';

export const createReview = async (body: AddReviewReq): Promise<{ message: string }> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/reviews/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('리뷰 작성 실패');

  const result: { message: string } = await res.json();
  return result;
};

export const fetchProductReviews = async (productId: number): Promise<SearchReviewListRes[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/reviews/product/${productId}`,
    {
      method: 'GET',
      cache: 'no-store',
    }
  );
  if (!res.ok) throw new Error('리뷰 목록 가져오기 실패');

  const result: SearchReviewListRes[] = await res.json();
  return result;
};
