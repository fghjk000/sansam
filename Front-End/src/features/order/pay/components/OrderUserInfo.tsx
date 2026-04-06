'use client';

import React from 'react';
import Image from 'next/image';
import type { OrderRes } from '@/types/order';

export const UserInfoSection = React.memo(function UserInfoSection({
  name,
  email,
  phone,
  onNameBlur,
  onEmailBlur,
  onPhoneBlur,
}: {
  name: string;
  email: string;
  phone: string;
  onNameBlur: (v: string) => void;
  onEmailBlur: (v: string) => void;
  onPhoneBlur: (v: string) => void;
}) {
  return (
    <section className="mb-14">
      <h2 className="mb-4 text-xl font-bold">주문자 정보</h2>
      <div className="flex flex-col gap-5">
        <div className="flex w-full flex-col">
          <h3>주문자*</h3>
          <input
            type="text"
            defaultValue={name}
            onBlur={(e) => onNameBlur(e.target.value)}
            className="border px-4 py-2"
          />
        </div>
        <div className="flex w-full flex-col">
          <h3>이메일*</h3>
          <input
            type="email"
            defaultValue={email}
            onBlur={(e) => onEmailBlur(e.target.value)}
            className="border px-4 py-2"
          />
        </div>
        <div className="flex w-full flex-col">
          <h3>휴대전화*</h3>
          <input
            type="tel"
            defaultValue={phone}
            onBlur={(e) => onPhoneBlur(e.target.value)}
            className="border px-4 py-2"
          />
        </div>
      </div>
    </section>
  );
});

export const ShippingAddressSection = React.memo(function ShippingAddressSection({
  address,
  onAddrBlur,
}: {
  address: string;
  onAddrBlur: (v: string) => void;
}) {
  return (
    <section className="mb-14">
      <h2 className="mb-4 text-xl font-bold">배송지</h2>
      <div className="mb-4 flex gap-4">
        <button className="border bg-gray-700 px-4 py-1">최근 배송지</button>
        <button className="border px-4 py-1">직접 입력</button>
      </div>
      <input
        type="text"
        defaultValue={address}
        onBlur={(e) => onAddrBlur(e.target.value)}
        className="w-full border px-4 py-2"
      />
    </section>
  );
});

export const DeliveryMessageSection = React.memo(function DeliveryMessageSection() {
  return (
    <section className="mb-14">
      <h2 className="mb-4 text-xl font-bold">배송 메시지</h2>
      <select className="w-full border px-4 py-2">
        <option>- 메시지 선택 (선택사항) -</option>
        <option>문 앞에 놓아주세요</option>
        <option>경비실에 맡겨주세요</option>
        <option>전화 후 전달해주세요</option>
      </select>
    </section>
  );
});

export const OrderProductListSection = React.memo(function OrderProductListSection({
  items,
}: {
  items: OrderRes['items'];
}) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 text-xl font-bold">주문 상품</h2>
      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div
            key={`${item.productId}_${item.productColor}_${item.productSize}`}
            className="flex items-start gap-4 border-b pb-4"
          >
            <div className="relative h-20 w-20 bg-gray-100">
              <Image
                src={item.orderProductImageUrl}
                alt={item.productName}
                fill
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div className="flex-1">
              <div className="font-semibold">{item.productName}</div>
              <div className="text-sm text-gray-500">{item.productPrice.toLocaleString()}원</div>
              <div className="text-sm text-gray-500">
                {item.productColor} / {item.productSize} / {item.quantity}개
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});
