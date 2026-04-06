'use client';

import React, { useState } from 'react';
import CustomerServiceLayout from '@/components/common/CustomerServiceLayout';
import { FiBell, FiStar, FiAlertCircle } from 'react-icons/fi';

interface Notice {
  id: string;
  title: string;
  content: string;
  category: 'important' | 'general' | 'event';
  createdAt: string;
  isNew?: boolean;
}

const mockNotices: Notice[] = [
  {
    id: '1',
    title: '[중요] 시스템 점검 안내',
    content:
      '2024년 1월 25일 새벽 2시부터 4시까지 시스템 점검이 진행됩니다. 점검 시간 동안 서비스 이용이 제한될 수 있습니다.',
    category: 'important',
    createdAt: '2024-01-20',
    isNew: true,
  },
  {
    id: '2',
    title: '[이벤트] 신년 맞이 할인 이벤트',
    content:
      '2024년 새해를 맞이하여 전 상품 20% 할인 이벤트를 진행합니다. 1월 1일부터 1월 15일까지 진행됩니다.',
    category: 'event',
    createdAt: '2024-01-15',
  },
  {
    id: '3',
    title: '[안내] 배송 정책 변경',
    content:
      '2024년 2월 1일부터 배송 정책이 변경됩니다. 무료배송 기준이 3만원에서 5만원으로 상향 조정됩니다.',
    category: 'general',
    createdAt: '2024-01-10',
  },
  {
    id: '4',
    title: '[공지] 개인정보처리방침 개정',
    content:
      '개인정보처리방침이 개정되었습니다. 주요 변경사항은 개인정보 수집 및 이용 목적 명시 강화입니다.',
    category: 'general',
    createdAt: '2024-01-05',
  },
];

const getCategoryInfo = (category: Notice['category']) => {
  switch (category) {
    case 'important':
      return {
        text: '중요',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <FiAlertCircle />,
      };
    case 'event':
      return { text: '이벤트', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: <FiStar /> };
    case 'general':
      return { text: '일반', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: <FiBell /> };
    default:
      return { text: '일반', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: <FiBell /> };
  }
};

const NoticesPage = () => {
  const [notices] = useState<Notice[]>(mockNotices);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: '전체' },
    { id: 'important', name: '중요' },
    { id: 'event', name: '이벤트' },
    { id: 'general', name: '일반' },
  ];

  const filteredNotices =
    selectedCategory === 'all'
      ? notices
      : notices.filter((notice) => notice.category === selectedCategory);

  return (
    <CustomerServiceLayout title="공지사항" description="최신 공지사항을 확인하세요" showBackButton>
      <div className="p-6">
        {/* 카테고리 필터 */}
        <div className="mb-6">
          <div className="flex space-x-2">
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

        {filteredNotices.length === 0 ? (
          <div className="py-12 text-center">
            <FiBell className="mx-auto mb-4 text-4xl text-gray-500" />
            <h3 className="mb-2 text-lg font-semibold text-white">공지사항이 없습니다</h3>
            <p className="text-gray-300">새로운 공지사항이 업데이트될 예정입니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotices.map((notice) => {
              const categoryInfo = getCategoryInfo(notice.category);
              return (
                <div key={notice.id} className="rounded-lg border border-gray-600 bg-gray-700 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${categoryInfo.bgColor} ${categoryInfo.color} flex items-center space-x-1`}
                      >
                        {categoryInfo.icon}
                        <span>{categoryInfo.text}</span>
                      </span>
                      {notice.isNew && (
                        <span className="rounded-full bg-red-900 px-2 py-1 text-xs font-medium text-red-300">
                          NEW
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-400">{notice.createdAt}</span>
                  </div>
                  <h3 className="mb-2 font-semibold text-white">{notice.title}</h3>
                  <p className="line-clamp-2 text-sm text-gray-300">{notice.content}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerServiceLayout>
  );
};

export default NoticesPage;
