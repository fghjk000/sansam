'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRecoilValue } from 'recoil';
import { useRouter } from 'next/navigation';

import { userStateAtom } from '@/lib/atom/user';
import PaymentModal from './PaymentModal';
import type { OrderInfo, OrderRes } from '@/types/order';

import {
  UserInfoSection,
  ShippingAddressSection,
  DeliveryMessageSection,
  OrderProductListSection,
} from './OrderUserInfo';

type Props = {
  orderNumber: string | null;
  totalAmount: string | null;
};

const OrderPriceCard = React.memo(function OrderPriceCard({
  amount,
  onPay,
  disabled,
}: {
  amount: number;
  onPay: () => void;
  disabled?: boolean;
}) {
  const amountText = amount.toLocaleString('ko-KR');

  return (
    <div className="sticky top-32 hidden h-fit w-1/3 border p-5 md:block">
      <div className="mb-2 flex justify-between">
        <span>총 상품금액</span>
        <span>{amountText}원</span>
      </div>
      <div className="mb-2 flex justify-between">
        <span>총 배송비</span>
        <span>0 원</span>
      </div>
      <div className="mt-4 flex justify-between text-lg font-bold text-orange-500">
        <span>결제 예정 금액</span>
        <span>{amountText}원</span>
      </div>
      <div className="mt-6 flex flex-col gap-2">
        <button className="border py-2" onClick={onPay} disabled={disabled}>
          {amountText}원 결제하기
        </button>
      </div>
    </div>
  );
});

export default function OrderForm({ orderNumber, totalAmount }: Props) {
  const router = useRouter();
  const user = useRecoilValue(userStateAtom);
  const userId = user?.id;

  const [order, setOrder] = useState<OrderRes | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  const [customer, setCustomer] = useState<OrderInfo>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.mobileNumber ?? '',
    address: '서울 강남구 테헤란로27길 29 13층',
  });

  const amount = Number(totalAmount ?? 0);
  const amountText = amount.toLocaleString('ko-KR');
  const items = order?.items ?? [];

  useEffect(() => {
    if (!userId) {
      alert('로그인이 필요합니다.');
      router.replace('/');
    }
  }, [userId, router]);

  useEffect(() => {
    if (!orderNumber || !totalAmount) {
      alert('유효하지 않은 접근입니다.');
      router.replace('/');
      return;
    }
    const cached = sessionStorage.getItem(`order:${orderNumber}`);
    if (cached) {
      try {
        setOrder(JSON.parse(cached));
      } catch (e) {
        console.log('주문 캐시 파싱 실패', e);
        alert('다시 시도해주세요');
      }
    }
  }, [orderNumber, totalAmount, router]);

  // 메모된 자식에게 전달할 핸들러는 useCallback으로 고정 => 정리
  const onNameBlur = useCallback((v: string) => {
    setCustomer((prev) => ({ ...prev, name: v }));
  }, []);
  const onEmailBlur = useCallback((v: string) => {
    setCustomer((prev) => ({ ...prev, email: v }));
  }, []);
  const onPhoneBlur = useCallback((v: string) => {
    setCustomer((prev) => ({ ...prev, phone: v }));
  }, []);
  const onAddrBlur = useCallback((v: string) => {
    setCustomer((prev) => ({ ...prev, address: v }));
  }, []);

  const onPay = useCallback(() => setShowPayment(true), []);

  return (
    <>
      <div className="flex w-full max-w-7xl px-8">
        <div className="w-full pr-6 md:w-2/3 md:overflow-y-auto">
          <UserInfoSection
            name={customer.name}
            email={customer.email}
            phone={customer.phone}
            onNameBlur={onNameBlur}
            onEmailBlur={onEmailBlur}
            onPhoneBlur={onPhoneBlur}
          />
          <ShippingAddressSection address={customer.address} onAddrBlur={onAddrBlur} />
          <DeliveryMessageSection />
          <OrderProductListSection items={items} />
        </div>

        <OrderPriceCard amount={Number(amount)} onPay={onPay} disabled={!amount} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white p-3 md:hidden">
        <button
          className="w-full rounded bg-black py-3 text-white"
          onClick={onPay}
          disabled={!amount}
        >
          {amountText}원 결제하기
        </button>
      </div>

      {showPayment && amount && orderNumber && (
        <PaymentModal
          orderId={orderNumber}
          // PaymentModal이 string을 받는다면 문자열로 변환
          amount={amount.toString()}
          customer={customer}
          onClose={() => setShowPayment(false)}
        />
      )}
    </>
  );
}
