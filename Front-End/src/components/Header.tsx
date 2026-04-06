'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FiMenu, FiChevronRight, FiBell } from 'react-icons/fi';
import NoticeModal from '@/features/alarm/components/NoticeModal';
import { useNotification } from '@/features/alarm/hooks/useNotification';
import { userStateAtom } from '@/lib/atom/user';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { closeSSEConnection } from '@/features/alarm/api/notifications';
import SearchModal from '@/features/search/components/SearchModal';

const categories = [
  {
    name: '여성',
    sub: [
      { name: '상의', sub: ['긴팔', '반팔'] },
      { name: '하의', sub: ['긴바지', '반바지', '치마'] },
    ],
  },
  {
    name: '남성',
    sub: [
      { name: '상의', sub: ['긴팔', '반팔'] },
      { name: '하의', sub: ['긴바지', '반바지'] },
    ],
  },
  {
    name: '잡화',
    sub: [
      { name: '향수', sub: [] },
      { name: '가방', sub: [] },
    ],
  },
  {
    name: 'Time Deal',
    sub: [],
  },
];

const Menu = React.memo(function Menu() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [mainCategory, setMainCategory] = React.useState<string | null>(null);
  const [subCategory, setSubCategory] = React.useState<string | null>(null);
  const currentSubCategory = categories.find((val) => val.name === mainCategory)?.sub ?? [];
  const currentDeepSubCategory =
    currentSubCategory.find((val) => val.name === subCategory)?.sub ?? [];

  const closeMenu = () => {
    setIsMenuOpen(false);
    setMainCategory(null);
    setSubCategory(null);
  };
  return (
    <div
      className="relative"
      onMouseEnter={() => setIsMenuOpen(true)}
      onMouseLeave={() => closeMenu()}
    >
      <button className="text-2xl text-[#c4a75a] transition-colors duration-200 hover:text-[#b3964a]">
        <FiMenu />
      </button>

      {isMenuOpen && (
        <div
          className="absolute top-full left-0 z-50 rounded-lg border border-[#e8e0d0] bg-gradient-to-b from-[#fefcf8] to-[#f8f4ed] text-[#4a4a4a] shadow-lg backdrop-blur-sm"
          onMouseEnter={() => setIsMenuOpen(true)}
          onMouseLeave={() => closeMenu()}
        >
          <div className="flex">
            {/* 메인 카테고리 영역 */}
            <div className="w-52 border-r border-[#e8e0d0]">
              <ul className="py-2">
                {categories.map((main) => (
                  <li
                    key={main.name}
                    className={`group flex cursor-pointer items-center justify-between px-4 py-4 transition-all duration-200 ${
                      mainCategory === main.name
                        ? 'bg-gradient-to-r from-[#f0e8d8] to-[#e8dcc8]'
                        : 'hover:bg-gradient-to-r hover:from-[#f0e8d8] hover:to-[#e8dcc8]'
                    }`}
                    onMouseEnter={() => {
                      setMainCategory(main.name);
                      setSubCategory(null);
                    }}
                    onClick={() => {
                      if (main.name === 'Time Deal') {
                        router.push('/time-deal');
                        closeMenu();
                      }
                    }}
                  >
                    <span className="text-sm font-medium transition-colors duration-200 group-hover:text-[#8b7355]">
                      {main.name}
                    </span>
                    {main.sub.length > 0 && (
                      <FiChevronRight className="text-[#c4a75a] transition-colors duration-200 group-hover:text-[#b3964a]" />
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* 서브 카테고리 영역 */}
            {mainCategory && currentSubCategory.length > 0 && (
              <div className="w-52 border-r border-[#e8e0d0]">
                <ul className="py-2">
                  {currentSubCategory.map((val) => (
                    <li
                      key={val.name}
                      className={`group flex cursor-pointer items-center justify-between px-4 py-4 transition-all duration-200 ${
                        subCategory === val.name
                          ? 'bg-gradient-to-r from-[#f0e8d8] to-[#e8dcc8]'
                          : 'hover:bg-gradient-to-r hover:from-[#f0e8d8] hover:to-[#e8dcc8]'
                      }`}
                      onMouseEnter={() => setSubCategory(val.name)}
                      onClick={() => {
                        if (val.sub.length === 0) {
                          router.push(
                            `/product/${encodeURIComponent(mainCategory!)}/${encodeURIComponent(val.name)}`
                          );
                        }
                        closeMenu();
                      }}
                    >
                      <span className="text-sm font-medium transition-colors duration-200 group-hover:text-[#8b7355]">
                        {val.name}
                      </span>
                      {val.sub.length > 0 && (
                        <FiChevronRight className="text-[#c4a75a] transition-colors duration-200 group-hover:text-[#b3964a]" />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 서브서브 카테고리 영역 */}
            {subCategory && currentDeepSubCategory.length > 0 && (
              <div className="w-52">
                <ul className="py-2">
                  {currentDeepSubCategory.map((val) => (
                    <li
                      key={val}
                      className="group cursor-pointer px-4 py-4 transition-all duration-200 hover:bg-gradient-to-r hover:from-[#f0e8d8] hover:to-[#e8dcc8]"
                      onClick={() => {
                        router.push(
                          `/product/${encodeURIComponent(mainCategory!)}/${encodeURIComponent(subCategory!)}/${encodeURIComponent(val)}`
                        );
                        closeMenu();
                      }}
                    >
                      <span className="text-sm font-medium transition-colors duration-200 group-hover:text-[#8b7355]">
                        {val}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

const Logo = React.memo(function Logo() {
  const router = useRouter();
  return (
    <h1
      className="ml-40 cursor-pointer font-serif text-4xl text-[#c4a75a]"
      onClick={() => router.push('/')}
    >
      Or de Firenz
    </h1>
  );
});

const Search = React.memo(function Search() {
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  return (
    <li className="relative">
      <span className="cursor-pointer hover:text-gray-400" onClick={() => setIsSearchOpen(true)}>
        Search
      </span>

      {isSearchOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsSearchOpen(false)} />
          <div className="absolute top-full right-0 z-50 mt-1 translate-x-37 -translate-y-8">
            <SearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
              onSubmit={(keyword) => {
                setIsSearchOpen(false);
                router.push(`/product?keyword=${encodeURIComponent(keyword)}`);
              }}
              variant="dropdown"
            />
          </div>
        </>
      )}
    </li>
  );
});
const Chat = React.memo(function Chat() {
  const router = useRouter();
  return (
    <li className="cursor-pointer hover:text-gray-400" onClick={() => router.push('/chat')}>
      Chat
    </li>
  );
});

const Cart = React.memo(function Cart() {
  const router = useRouter();
  return (
    <li className="cursor-pointer hover:text-gray-400" onClick={() => router.push('/order/cart')}>
      Cart
    </li>
  );
});

const My = React.memo(function My() {
  const user = useRecoilValue(userStateAtom);
  const router = useRouter();
  return (
    <li
      className="cursor-pointer hover:text-gray-400"
      onClick={() => {
        if (!user?.id) {
          router.push('/login');
        } else {
          router.push('/my');
        }
      }}
      //onClick={() => router.push('/my')}
    >
      My
    </li>
  );
});

const Notice = React.memo(function Notice() {
  const user = useRecoilValue(userStateAtom);
  const {
    notificationBadgeCount,
    showNoticeModal,
    openNoticeModal,
    closeNoticeModal,
    updateUnreadCount,
  } = useNotification();

  const onClickBell = useCallback(() => {
    if (user?.id) openNoticeModal();
    else console.log('❌ 로그인 필요');
  }, [user?.id, openNoticeModal]);

  return (
    <>
      <li className="relative">
        <div className="relative" onClick={onClickBell}>
          <FiBell className="translate-y-1 cursor-pointer text-xl text-[#c4a75a] hover:text-gray-400" />
          {user?.id && notificationBadgeCount > 0 && (
            <span className="absolute -top-2 -right-2 flex h-[18px] min-w-[18px] scale-100 transform animate-bounce animate-pulse items-center justify-center rounded-full bg-red-400 text-[10px] font-semibold text-white shadow-md transition-transform duration-200 hover:scale-110">
              {notificationBadgeCount > 10 ? '10+' : notificationBadgeCount}
            </span>
          )}
        </div>
      </li>
      <li className="relative">
        {user?.id && showNoticeModal && (
          <NoticeModal
            onClose={closeNoticeModal}
            userId={String(user.id)}
            onUnreadCountChange={updateUnreadCount}
          />
        )}
      </li>
    </>
  );
});

const Header = () => {
  const user = useRecoilValue(userStateAtom);
  // 알림 관련 로직을 커스텀 훅으로 분리
  const {
    notificationBadgeCount,
    showNoticeModal,
    openNoticeModal,
    closeNoticeModal,
    updateUnreadCount,
    userId,
    sseConnectionStatus,
  } = useNotification();

  return (
    <header className="relative mx-10 mx-auto my-10 flex w-full max-w-7xl items-center justify-between px-4 py-4 text-white">
      {/* 메뉴 버튼 */}
      <Menu />
      {/* 로고 */}
      <Logo />
      {/* 우측 메뉴 */}
      <div className="flex items-center text-lg">
        <ul className="flex gap-2 text-[#c4a75a]">
          {/* serach */}
          <Search />
          <Chat />
          <Cart />
          <My />
          <Notice />
        </ul>
      </div>
    </header>
  );
};

export default Header;
