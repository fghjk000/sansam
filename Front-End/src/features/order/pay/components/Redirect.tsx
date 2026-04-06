'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { confirmPayment } from '@/features/order/pay/api/orderConfirm';

type Props = {
  paymentKey: string | null;
  orderId: string | null;
  amount: string | null;
};

export default function Redirect({ paymentKey, orderId, amount }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      setError('결제 정보가 누락되었습니다.');
      return;
    }

    (async () => {
      try {
        await confirmPayment({
          paymentKey,
          orderId,
          amount: parseInt(amount, 10),
        });
        router.replace('/order/success');
      } catch (e: any) {
        console.error('결제 승인 실패:', e);
        setError(e?.message || '결제 승인 중 오류가 발생했습니다.');
        setTimeout(() => router.replace('/order/fail'), 1500);
      }
    })();
  }, [paymentKey, orderId, amount, router]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.7)]">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 text-center shadow-lg">
        {error ? (
          <>
            <p className="font-semibold text-red-600">결제 승인 실패</p>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
            <p className="text-lg font-semibold text-gray-800">결제 승인 처리 중입니다...</p>
            <p className="mt-2 text-sm text-gray-500">잠시만 기다려주세요</p>
          </>
        )}
      </div>
    </div>
  );
}
