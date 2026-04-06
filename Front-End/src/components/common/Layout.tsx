'use client';

import React from 'react';
import Header from '../Header';
import Footer from '../Footer';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <Header />

      {/* 메인 컨텐츠 - 헤더 너비에 맞춰 중앙 정렬 */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>

      {/* 푸터 */}
      <Footer />
    </div>
  );
};

export default Layout;
