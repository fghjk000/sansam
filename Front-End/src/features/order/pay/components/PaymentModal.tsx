'use client';

import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import { useEffect, useState } from 'react';
import { useRecoilValue } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal';

interface Props {
  orderId: string;
  amount: string;
  customer: { name: string; email: string; phone: string; address: string };
  onClose: () => void;
}

export default function PaymentModal({ orderId, amount, customer, onClose }: Props) {
  const router = useRouter();
  const user = useRecoilValue(userStateAtom);
  const userId = user?.id;
  const [widgets, setWidgets] = useState<any>(null);
  const [ready, setReady] = useState(false);

  // const [stage, setStage] = useState<'form' | 'loading' | 'error'>('form');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!userId) return;
    loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!)
      .then((tossPayments) =>
        tossPayments.widgets({
          customerKey: `user_${userId}_${Date.now()}`,
        })
      )
      .then(setWidgets)
      .catch((e) => {
        console.error(e);
        setErrorMsg('결제 위젯 초기화 실패');
        // setStage('error');
      });
  }, [userId]);

  useEffect(() => {
    if (!widgets) return;
    widgets
      .setAmount({ value: parseInt(amount), currency: 'KRW' })
      .then(() =>
        Promise.all([
          widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
          widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
        ])
      )
      .then(() => setReady(true))
      .catch((e: any) => {
        console.error(e);
        setErrorMsg('위젯 렌더링 실패');
        // setStage('error');
      });
  }, [widgets, amount]);

  const handlePayment = async () => {
    if (!widgets || !ready) return;

    try {
      const result = await widgets.requestPayment({
        orderId: orderId || `order_${Date.now()}`,
        orderName: `주문번호 ${orderId}`,
        successUrl: `${window.location.origin}/order/redirect`,
        failUrl: `${window.location.origin}/order/fail`,
        customerEmail: customer.email,
        customerName: customer.name,
        customerMobilePhone: customer.phone,
      });
    } catch (e: any) {
      console.error(e);
      alert(e.message);
      //setErrorMsg(e.message || '결제 처리 중 오류가 발생했습니다.');
      // setStage('error');
    }
  };

  if (errorMsg) {
    return <Modal title="결제 오류" content={errorMsg} buttonLabel="확인" onConfirm={onClose} />;
  }

  return errorMsg ? (
    <Modal title="결제 오류" content={errorMsg} buttonLabel="돌아가기" onConfirm={onClose} />
  ) : (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.7)]">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <div id="payment-method" className="mb-4 min-h-[200px] border p-4" />
        <div id="agreement" className="mb-4 min-h-[100px] border-dashed p-4" />
        <div className="text-bold flex flex-col gap-2 text-lg">
          <button
            onClick={handlePayment}
            disabled={!ready}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            결제하기
          </button>
          <button onClick={onClose} className="rounded border px-4 py-2 text-gray-600">
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
