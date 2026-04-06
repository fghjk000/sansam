import { PaginatedCartRes, AddCartRequest, DeleteCartRequest } from '@/types/cart';
//import { mockProductCart } from '@/mock/cart';

export const getUserCart = async (userId: string): Promise<PaginatedCartRes> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/carts/search?userId=${userId}`
  );
  if (!res.ok) throw new Error('장바구니 조회 실패');

  const result: PaginatedCartRes = await res.json();
  return result;
  //return mockProductCart;
};

export const addUserCart = async (payLoad: AddCartRequest): Promise<void> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/carts/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payLoad),
  });

  if (!res.ok) throw new Error('장바구니 추가 실패');

  const result = await res.json();
  return result;
};

export const deleteUserCart = async (payLoad: DeleteCartRequest): Promise<void> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/carts/delete`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payLoad),
  });
  if (!res.ok) throw new Error('장바구니 삭제 실패');

  const result = await res.json();
  return result;
};
