'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiPlus } from 'react-icons/fi';

interface CustomerServiceLayoutProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  showBackButton?: boolean;
  showAddButton?: boolean;
  onAddClick?: () => void;
  addButtonText?: string;
}

const CustomerServiceLayout: React.FC<CustomerServiceLayoutProps> = ({
  title,
  description,
  children,
  showBackButton = true,
  showAddButton = false,
  onAddClick,
  addButtonText = '새로 만들기',
}) => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {showBackButton && (
                <button
                  onClick={() => router.back()}
                  className="rounded-lg border border-gray-700 bg-gray-800 p-2 shadow-sm transition-colors duration-200 hover:bg-gray-700"
                >
                  <FiArrowLeft className="text-gray-300" />
                </button>
              )}
              <div>
                <h1 className="mb-2 text-3xl font-bold text-white">{title}</h1>
                {description && <p className="text-gray-300">{description}</p>}
              </div>
            </div>
            {showAddButton && onAddClick && (
              <button
                onClick={onAddClick}
                className="flex items-center space-x-2 rounded-lg bg-gray-600 px-4 py-2 text-white transition-colors duration-200 hover:bg-gray-700"
              >
                <FiPlus className="text-sm" />
                <span>{addButtonText}</span>
              </button>
            )}
          </div>
        </div>

        {/* 컨텐츠 */}
        <div className="rounded-lg bg-gray-800 shadow-md">{children}</div>
      </div>
    </div>
  );
};

export default CustomerServiceLayout;
