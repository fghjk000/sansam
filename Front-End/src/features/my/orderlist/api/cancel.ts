import { CancelRequest, CancelRes } from '@/types/cancel';

export async function cancelOrder(payload: CancelRequest): Promise<CancelRes[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/pay/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || '결제취소 실패');
  }

  const result = await res.json();
  return result;
}
