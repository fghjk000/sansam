'use client';

import React, { useState } from 'react';
import CustomerServiceLayout from '@/components/common/CustomerServiceLayout';
import { FiMessageSquare, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';

interface Inquiry {
  id: string;
  title: string;
  content: string;
  status: 'pending' | 'answered' | 'closed';
  createdAt: string;
  answeredAt?: string;
  category: string;
}

const mockInquiries: Inquiry[] = [
  {
    id: '1',
    title: '배송 관련 문의드립니다',
    content: '주문한 상품이 예상보다 늦게 도착하고 있습니다. 배송 상태를 확인해주세요.',
    status: 'answered',
    createdAt: '2024-01-15',
    answeredAt: '2024-01-16',
    category: '배송문의',
  },
  {
    id: '2',
    title: '환불 신청합니다',
    content: '상품에 하자가 있어서 환불을 신청합니다.',
    status: 'pending',
    createdAt: '2024-01-20',
    category: '환불/교환',
  },
  {
    id: '3',
    title: '회원정보 수정 요청',
    content: '연락처 정보를 변경하고 싶습니다.',
    status: 'closed',
    createdAt: '2024-01-10',
    answeredAt: '2024-01-11',
    category: '회원정보',
  },
];

const getStatusInfo = (status: Inquiry['status']) => {
  switch (status) {
    case 'pending':
      return {
        text: '답변 대기',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <FiClock />,
      };
    case 'answered':
      return {
        text: '답변 완료',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <FiCheckCircle />,
      };
    case 'closed':
      return {
        text: '처리 완료',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <FiXCircle />,
      };
    default:
      return {
        text: '알 수 없음',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <FiClock />,
      };
  }
};

const InquiriesPage = () => {
  const [inquiries] = useState<Inquiry[]>(mockInquiries);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddInquiry = () => {
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
  };

  return (
    <CustomerServiceLayout
      title="1:1 문의 내역"
      description="나의 문의 내역을 확인하세요"
      showAddButton
      onAddClick={handleAddInquiry}
      addButtonText="새 문의 작성"
    >
      <div className="p-6">
        {inquiries.length === 0 ? (
          <div className="py-12 text-center">
            <FiMessageSquare className="mx-auto mb-4 text-4xl text-gray-500" />
            <h3 className="mb-2 text-lg font-semibold text-white">문의 내역이 없습니다</h3>
            <p className="text-gray-300">새로운 문의를 작성해보세요.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => {
              const statusInfo = getStatusInfo(inquiry.status);
              return (
                <div key={inquiry.id} className="rounded-lg border border-gray-600 bg-gray-700 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${statusInfo.bgColor} ${statusInfo.color} flex items-center space-x-1`}
                      >
                        {statusInfo.icon}
                        <span>{statusInfo.text}</span>
                      </span>
                      <span className="rounded bg-gray-600 px-2 py-1 text-sm text-gray-300">
                        {inquiry.category}
                      </span>
                    </div>
                    <span className="text-sm text-gray-400">{inquiry.createdAt}</span>
                  </div>
                  <h3 className="mb-2 font-semibold text-white">{inquiry.title}</h3>
                  <p className="line-clamp-2 text-sm text-gray-300">{inquiry.content}</p>
                  {inquiry.answeredAt && (
                    <p className="mt-2 text-xs text-gray-400">답변일: {inquiry.answeredAt}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 새 문의 작성 모달 */}
      {showAddModal && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div className="mx-4 max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white">
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">새 문의 작성</h2>
                <button onClick={handleCloseAddModal} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">카테고리</label>
                  <select className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
                    <option value="">카테고리를 선택하세요</option>
                    <option value="배송문의">배송문의</option>
                    <option value="환불/교환">환불/교환</option>
                    <option value="회원정보">회원정보</option>
                    <option value="결제문의">결제문의</option>
                    <option value="기타">기타</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">제목</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    placeholder="문의 제목을 입력하세요"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">내용</label>
                  <textarea
                    rows={6}
                    className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    placeholder="문의 내용을 자세히 입력하세요"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={handleCloseAddModal}
                    className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 transition-colors duration-200 hover:bg-gray-300"
                  >
                    취소
                  </button>
                  <button className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors duration-200 hover:bg-blue-700">
                    문의 등록
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </CustomerServiceLayout>
  );
};

export default InquiriesPage;
