import { UserOrderedReq, PaginatedOrderedRes } from '@/types/order';
//import { mockUserOrderedList } from '@/mock/orderlist';

export async function getUserOrders({
  userId,
  page = 0,
  size = 5,
}: UserOrderedReq): Promise<PaginatedOrderedRes> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/orders/user/${userId}`, {
    method: 'GET',
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || '주문목록 조회 실패');
  }
  const result: PaginatedOrderedRes = await res.json();
  return result;
  //return mockUserOrderedList;
}
