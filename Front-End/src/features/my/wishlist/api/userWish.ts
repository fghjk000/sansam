import { AddLikedReq, DeleteLikedReq, PaginatedWishRes } from '@/types/userWish';
import { mockProductWish } from '@/mock/wishlist';

export const addUserWish = async (payLoad: AddLikedReq) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/wishes/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payLoad),
  });
  if (!res.ok) throw new Error('위시리스트 업데이트 실패');

  const result = await res.json();
  return result;
};

export const deleteUserWish = async (payLoad: DeleteLikedReq) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/wishes/delete`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payLoad),
  });
  if (!res.ok) throw new Error('위시리스트 업데이트 실패');

  const result = await res.json();
  return result;
};

export const getUserWish = async (
  userId: number,
  page: number,
  size: number
): Promise<PaginatedWishRes> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/wishes/list?userId=${userId}&page=${page}&size=${size}`,
    {
      method: 'GET',
      cache: 'no-store',
    }
  );
  if (!res.ok) throw new Error('위시리스트 가져오기 실패');

  const result: PaginatedWishRes = await res.json();
  return result;
  //return mockProductWish;
};
