'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { FiArrowRight, FiMessageSquare, FiPackage, FiBell, FiHelpCircle } from 'react-icons/fi';

const CustomerServicePage = () => {
  const router = useRouter();

  const serviceItems = [
    {
      title: '1:1 문의 내역',
      description: '나의 문의 내역을 확인하세요',
      icon: <FiMessageSquare className="text-2xl" />,
      path: '/customer-service/inquiries',
      color: 'bg-gray-600',
    },
    {
      title: '상품 문의 내역',
      description: '상품 관련 문의 내역을 확인하세요',
      icon: <FiPackage className="text-2xl" />,
      path: '/customer-service/product-inquiries',
      color: 'bg-gray-600',
    },
    {
      title: '공지사항',
      description: '최신 공지사항을 확인하세요',
      icon: <FiBell className="text-2xl" />,
      path: '/customer-service/notices',
      color: 'bg-gray-600',
    },
    {
      title: '자주 묻는 질문',
      description: '자주 묻는 질문과 답변을 확인하세요',
      icon: <FiHelpCircle className="text-2xl" />,
      path: '/customer-service/faq',
      color: 'bg-gray-600',
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-white">고객센터</h1>
          <p className="text-gray-300">무엇을 도와드릴까요?</p>
        </div>

        {/* 서비스 메뉴 */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {serviceItems.map((item, index) => (
            <div
              key={index}
              onClick={() => router.push(item.path)}
              className="cursor-pointer rounded-lg border border-gray-700 bg-gray-800 p-6 shadow-md transition-shadow duration-200 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`rounded-lg p-3 ${item.color} text-white`}>{item.icon}</div>
                  <div>
                    <h3 className="mb-1 text-lg font-semibold text-white">{item.title}</h3>
                    <p className="text-sm text-gray-300">{item.description}</p>
                  </div>
                </div>
                <FiArrowRight className="text-gray-400" />
              </div>
            </div>
          ))}
        </div>

        {/* 연락처 정보 */}
        <div className="mt-12 rounded-lg bg-gray-800 p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-white">연락처 정보</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 p-3">
                <FiMessageSquare className="text-xl text-gray-300" />
              </div>
              <h3 className="mb-1 font-semibold text-white">고객센터</h3>
              <p className="text-sm text-gray-300">1588-0000</p>
              <p className="text-xs text-gray-400">평일 09:00 - 18:00</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 p-3">
                <FiPackage className="text-xl text-gray-300" />
              </div>
              <h3 className="mb-1 font-semibold text-white">배송문의</h3>
              <p className="text-sm text-gray-300">1588-0001</p>
              <p className="text-xs text-gray-400">평일 09:00 - 18:00</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 p-3">
                <FiBell className="text-xl text-gray-300" />
              </div>
              <h3 className="mb-1 font-semibold text-white">환불/교환</h3>
              <p className="text-sm text-gray-300">1588-0002</p>
              <p className="text-xs text-gray-400">평일 09:00 - 18:00</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerServicePage;
