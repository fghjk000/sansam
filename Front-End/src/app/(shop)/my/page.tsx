'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiChevronRight } from 'react-icons/fi';
import { userStateAtom } from '@/lib/atom/user';
import { closeSSEConnection } from '@/features/alarm/api/notifications';
import { useRecoilState } from 'recoil';

export default function MyPage() {
  const name = '김현경';
  const router = useRouter();
  const [user, setUser] = useRecoilState(userStateAtom);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
  }, [userId]);

  const handleLogout = () => {
    console.log('로그아웃 - SSE 연결 해제');
    // SSE 연결 해제
    closeSSEConnection();
    // 사용자 상태 초기화
    setUser(null);
    // 세션 스토리지 정리
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('userState');
    }
    // 홈으로 이동
    router.push('/');
  };

  const menuList = [
    {
      items: [
        { label: '주문내역', href: '/orderlist' },
        { label: '취소/반품/교환 내역', href: '/returns' },
        { label: '나의 위시리스트', href: '/wishlist' },
        { label: '참여 단톡방리스트', href: '/chat' },
      ],
    },
    {
      items: [
        { label: '고객센터', href: '/customer-service' },
        { label: '1:1 문의 내역', href: '/customer-service/inquiries' },
        { label: '상품 문의 내역', href: '/customer-service/product-inquiries' },
        { label: '공지사항', href: '/customer-service/notices' },
      ],
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center space-y-3 border pt-5 text-lg">
      <div className="mb-10 flex w-full flex-col items-start space-y-3 px-10">
        <div className="space-y-2 text-xl">
          <p>{user?.name} 님은</p>
          <p>[MEMBER] 회원이십니다.</p>
        </div>

        <hr className="w-full border-t border-gray-300" />

        <button className="flex flex-row items-center gap-2">
          리뷰 작성하러 가기
          <FiChevronRight />
        </button>
      </div>

      <hr className="w-full border-t border-gray-300" />

      <div className="w-full space-y-3 space-y-7 px-10 pt-6">
        {menuList.map((section, i) => (
          <div key={i} className="space-y-7">
            {section.items.map((item, idx) => (
              <div
                key={idx}
                className="cursor-pointer space-y-10 hover:text-gray-600"
                //onClick={() => router.push(item.href)}
                onClick={() => router.push(`/my/${item.href}`)}
              >
                <span className="flex flex-row items-center justify-between gap-2">
                  {item.label}
                  <FiChevronRight className="text-xl" />
                </span>
              </div>
            ))}
            <hr className="w-full border-t border-gray-200" />
          </div>
        ))}
      </div>

      <div
        className="mb-5 w-full cursor-pointer px-10 text-left text-red-500"
        onClick={handleLogout}
        // onClick={() => {
        //   setUser(null);
        //   router.push('/');
        // }}
      >
        로그아웃
      </div>
    </div>
  );
}
