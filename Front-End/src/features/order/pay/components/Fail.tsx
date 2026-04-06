'use client';

import { useRouter } from 'next/navigation';
import { StepHeader } from '../../components/StepHeader';

type Props = {
  orderNumber: string | null;
  totalAmount: string | null;
};

export default function Fail({ orderNumber, totalAmount }: Props) {
  const router = useRouter();

  const handleRetry = () => {
    if (!orderNumber || !totalAmount) {
      alert('주문 정보를 다시 불러올 수 없습니다.');
      return;
    }
    router.push(`/order/orderform?orderNumber=${orderNumber}&totalAmount=${totalAmount}`);
  };

  return (
    <div className="flex flex-col items-center space-y-15">
      <StepHeader step={2} />
      <div className="flex w-full max-w-7xl px-8">
        <div className="w-full py-20 text-center">
          <h2 className="mb-4 text-2xl font-semibold">
            <span className="text-red-600">결제에 실패</span>했습니다.
          </h2>
          <p className="mb-6 text-gray-500">
            결제가 정상적으로 처리되지 않았습니다. 다시 시도해 주세요.
          </p>
          <div className="mt-20 flex justify-center gap-4">
            {/* <button onClick={handleRetry} className="w-50 rounded border border-gray-400 px-6 py-2 hover:bg-gray-100">
              주문서로 돌아가기
            </button> */}
            <button
              onClick={() => router.push('/')}
              className="w-50 rounded border border-gray-400 px-6 py-2 hover:bg-gray-100"
            >
              홈으로
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
