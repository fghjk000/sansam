'use client';

import React, { useState } from 'react';
import CustomerServiceLayout from '@/components/common/CustomerServiceLayout';
import { FiPackage, FiClock, FiCheckCircle, FiXCircle, FiImage } from 'react-icons/fi';

interface ProductInquiry {
  id: string;
  productName: string;
  productImage: string;
  title: string;
  content: string;
  status: 'pending' | 'answered' | 'closed';
  createdAt: string;
  answeredAt?: string;
  category: string;
}

const mockProductInquiries: ProductInquiry[] = [
  {
    id: '1',
    productName: '베이직 니트 스웨터',
    productImage: '',
    title: '사이즈 문의드립니다',
    content: 'M 사이즈와 L 사이즈 중 어떤 것이 더 적합할까요? 키 170cm, 체중 65kg입니다.',
    status: 'answered',
    createdAt: '2024-01-15',
    answeredAt: '2024-01-16',
    category: '사이즈문의',
  },
  {
    id: '2',
    productName: '데님 자켓',
    productImage: '',
    title: '색상 차이 문의',
    content: '사진과 실제 색상이 다른 것 같은데, 실제 색상이 어떤지 알려주세요.',
    status: 'pending',
    createdAt: '2024-01-20',
    category: '색상문의',
  },
  {
    id: '3',
    productName: '가죽 백팩',
    productImage: '',
    title: '재질 문의',
    content: '가죽 종류와 내구성에 대해 궁금합니다.',
    status: 'closed',
    createdAt: '2024-01-10',
    answeredAt: '2024-01-11',
    category: '재질문의',
  },
];

const getStatusInfo = (status: ProductInquiry['status']) => {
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

const ProductInquiriesPage = () => {
  const [productInquiries] = useState<ProductInquiry[]>(mockProductInquiries);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddInquiry = () => {
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
  };

  return (
    <CustomerServiceLayout
      title="상품 문의 내역"
      description="상품 관련 문의 내역을 확인하세요"
      showAddButton
      onAddClick={handleAddInquiry}
      addButtonText="새 상품 문의"
    >
      <div className="p-6">
        {productInquiries.length === 0 ? (
          <div className="py-12 text-center">
            <FiPackage className="mx-auto mb-4 text-4xl text-gray-500" />
            <h3 className="mb-2 text-lg font-semibold text-white">상품 문의 내역이 없습니다</h3>
            <p className="text-gray-300">새로운 상품 문의를 작성해보세요.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {productInquiries.map((inquiry) => {
              const statusInfo = getStatusInfo(inquiry.status);
              return (
                <div key={inquiry.id} className="rounded-lg border border-gray-600 bg-gray-700 p-4">
                  <div className="flex items-start space-x-4">
                    {/* 상품 이미지 */}
                    <div className="flex-shrink-0">
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-600">
                        <FiImage className="text-gray-400" />
                      </div>
                    </div>

                    {/* 문의 내용 */}
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">{inquiry.productName}</h3>
                        <span className="text-sm text-gray-400">{inquiry.createdAt}</span>
                      </div>

                      <div className="mb-3 flex items-center space-x-3">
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

                      <h4 className="mb-1 font-semibold text-white">{inquiry.title}</h4>
                      <p className="line-clamp-2 text-sm text-gray-300">{inquiry.content}</p>

                      {inquiry.answeredAt && (
                        <p className="mt-2 text-xs text-gray-400">답변일: {inquiry.answeredAt}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 새 상품 문의 작성 모달 */}
      {showAddModal && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div className="mx-4 max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white">
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">새 상품 문의 작성</h2>
                <button onClick={handleCloseAddModal} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">상품 선택</label>
                  <select className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
                    <option value="">상품을 선택하세요</option>
                    <option value="베이직 니트 스웨터">베이직 니트 스웨터</option>
                    <option value="데님 자켓">데님 자켓</option>
                    <option value="가죽 백팩">가죽 백팩</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    문의 카테고리
                  </label>
                  <select className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
                    <option value="">카테고리를 선택하세요</option>
                    <option value="사이즈문의">사이즈문의</option>
                    <option value="색상문의">색상문의</option>
                    <option value="재질문의">재질문의</option>
                    <option value="배송문의">배송문의</option>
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
                    placeholder="상품에 대한 문의 내용을 자세히 입력하세요"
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

export default ProductInquiriesPage;
