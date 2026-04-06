'use client';

import { useEffect } from 'react';
import { StepHeader } from '@/features/order/components/StepHeader';
import { useRouter } from 'next/navigation';

export default function OrderSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    window.history.replaceState(null, '', '/order/success');
    const handlePopState = () => {
      alert('이전 페이지로 돌아갈 수 없습니다.');
      router.replace('/');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return (
    <div className="flex flex-col items-center space-y-15">
      <StepHeader step={2} />
      <div className="flex w-full max-w-7xl px-8">
        <div className="w-full py-20 text-center">
          <h2 className="mb-4 text-2xl font-semibold">결제가 완료되었습니다!</h2>
          <p className="mb-6 text-gray-500">주문이 정상적으로 접수되었습니다.</p>
          <div className="mt-20 flex justify-center gap-4">
            <button
              onClick={() => router.push('/my/orderlist')}
              className="text-white-700 w-50 rounded border border-gray-400 px-6 py-2 hover:bg-gray-100 hover:text-gray-700"
            >
              주문 내역 보기
            </button>
            <button
              onClick={() => router.push('/')}
              className="text-white-700 w-50 rounded border border-gray-400 px-6 py-2 hover:bg-gray-100 hover:text-gray-700"
            >
              홈으로
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
