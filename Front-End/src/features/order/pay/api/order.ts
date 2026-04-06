import { OrderReq, OrderRes } from '@/types/order';
//import { mockProductOrder } from '@/mock/order';

export const saveOrder = async (order: OrderReq): Promise<OrderRes> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/orders/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
  if (!res.ok) throw new Error('주문정보 저장 실패');

  const result: OrderRes = await res.json();
  return result;
  //return mockProductOrder;
};
