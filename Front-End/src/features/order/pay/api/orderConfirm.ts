type ConfirmPaymentParams = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

export async function confirmPayment({ paymentKey, orderId, amount }: ConfirmPaymentParams) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/pay/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || '결제 승인 중 오류가 발생했습니다.');
  }

  const contentType = res.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  } else {
    const text = await res.text();
    return text;
  }
}
