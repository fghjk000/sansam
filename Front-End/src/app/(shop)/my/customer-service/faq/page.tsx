'use client';

import React, { useState } from 'react';
import CustomerServiceLayout from '@/components/common/CustomerServiceLayout';
import { FiHelpCircle, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: 'order' | 'delivery' | 'return' | 'payment' | 'account';
}

const mockFAQs: FAQ[] = [
  {
    id: '1',
    question: '주문 취소는 언제까지 가능한가요?',
    answer:
      '주문 취소는 상품 발송 전까지 가능합니다. 발송이 시작되면 취소가 불가능하며, 반품/교환으로 진행해주세요.',
    category: 'order',
  },
  {
    id: '2',
    question: '배송은 얼마나 걸리나요?',
    answer:
      '일반 배송은 주문 후 1-2일 내 발송되며, 배송 소요시간은 2-3일입니다. 특급 배송은 당일 발송 가능합니다.',
    category: 'delivery',
  },
  {
    id: '3',
    question: '반품/교환은 어떻게 하나요?',
    answer:
      '상품 수령 후 7일 이내에 반품/교환 신청이 가능합니다. 단, 상품의 상태가 원상태여야 하며, 착용 흔적이 있으면 불가능합니다.',
    category: 'return',
  },
  {
    id: '4',
    question: '결제 방법은 어떤 것들이 있나요?',
    answer:
      '신용카드, 체크카드, 계좌이체, 간편결제(카카오페이, 네이버페이, 페이팔) 등 다양한 결제 방법을 제공합니다.',
    category: 'payment',
  },
  {
    id: '5',
    question: '회원 탈퇴는 어떻게 하나요?',
    answer:
      '마이페이지 > 설정 > 회원 탈퇴에서 탈퇴 신청이 가능합니다. 탈퇴 시 모든 개인정보가 삭제되며 복구가 불가능합니다.',
    category: 'account',
  },
  {
    id: '6',
    question: '무료배송 기준이 어떻게 되나요?',
    answer:
      '5만원 이상 주문 시 무료배송이 적용됩니다. 5만원 미만 주문 시 배송비 3,000원이 추가됩니다.',
    category: 'delivery',
  },
  {
    id: '7',
    question: '사이즈 교환은 가능한가요?',
    answer:
      '네, 상품 수령 후 7일 이내에 사이즈 교환이 가능합니다. 단, 해당 사이즈의 재고가 있어야 합니다.',
    category: 'return',
  },
  {
    id: '8',
    question: '포인트는 어떻게 적립되나요?',
    answer:
      '구매 금액의 1%가 포인트로 적립됩니다. 적립된 포인트는 다음 주문 시 1포인트 = 1원으로 사용 가능합니다.',
    category: 'payment',
  },
];

const getCategoryInfo = (category: FAQ['category']) => {
  switch (category) {
    case 'order':
      return { text: '주문', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    case 'delivery':
      return { text: '배송', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    case 'return':
      return { text: '반품/교환', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    case 'payment':
      return { text: '결제', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    case 'account':
      return { text: '회원정보', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    default:
      return { text: '기타', color: 'text-gray-600', bgColor: 'bg-gray-100' };
  }
};

const FAQPage = () => {
  const [faqs] = useState<FAQ[]>(mockFAQs);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const categories = [
    { id: 'all', name: '전체' },
    { id: 'order', name: '주문' },
    { id: 'delivery', name: '배송' },
    { id: 'return', name: '반품/교환' },
    { id: 'payment', name: '결제' },
    { id: 'account', name: '회원정보' },
  ];

  const filteredFAQs =
    selectedCategory === 'all' ? faqs : faqs.filter((faq) => faq.category === selectedCategory);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <CustomerServiceLayout
      title="자주 묻는 질문"
      description="자주 묻는 질문과 답변을 확인하세요"
      showBackButton
    >
      <div className="p-6">
        {/* 카테고리 필터 */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                  selectedCategory === category.id
                    ? 'bg-gray-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {filteredFAQs.length === 0 ? (
          <div className="py-12 text-center">
            <FiHelpCircle className="mx-auto mb-4 text-4xl text-gray-500" />
            <h3 className="mb-2 text-lg font-semibold text-white">
              해당 카테고리의 FAQ가 없습니다
            </h3>
            <p className="text-gray-300">다른 카테고리를 선택해보세요.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFAQs.map((faq) => {
              const categoryInfo = getCategoryInfo(faq.category);
              const isExpanded = expandedItems.has(faq.id);

              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-lg border border-gray-600 bg-gray-700"
                >
                  <button
                    onClick={() => toggleExpanded(faq.id)}
                    className="flex w-full items-center justify-between p-4 text-left transition-colors duration-200 hover:bg-gray-600"
                  >
                    <div className="flex items-center space-x-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${categoryInfo.bgColor} ${categoryInfo.color}`}
                      >
                        {categoryInfo.text}
                      </span>
                      <span className="font-medium text-white">{faq.question}</span>
                    </div>
                    {isExpanded ? (
                      <FiChevronUp className="text-gray-400" />
                    ) : (
                      <FiChevronDown className="text-gray-400" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4">
                      <div className="border-t border-gray-600 pt-4">
                        <p className="leading-relaxed text-gray-300">{faq.answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 추가 도움말 */}
        <div className="mt-8 rounded-lg bg-gray-700 p-4">
          <h3 className="mb-2 font-semibold text-white">더 많은 도움이 필요하신가요?</h3>
          <p className="mb-3 text-sm text-gray-300">
            위의 FAQ에서 원하는 답변을 찾지 못하셨다면, 1:1 문의를 통해 직접 문의해주세요.
          </p>
          <button className="text-sm font-medium text-blue-400 hover:text-blue-300">
            1:1 문의하기 →
          </button>
        </div>
      </div>
    </CustomerServiceLayout>
  );
};

export default FAQPage;
