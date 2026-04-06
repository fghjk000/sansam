'use client';

import React, { useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { userStateAtom } from '@/lib/atom/user';
import { useSetRecoilState } from 'recoil';
import { getLoginInfo } from '@/features/login/api/login';
import { UserInfo, LoginReq } from '@/types/user';

export default function LoginForm() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const setUserState = useSetRecoilState(userStateAtom);

  const handleLogin = useCallback(async () => {
    const email = emailRef.current?.value.trim() ?? '';
    const password = passwordRef.current?.value ?? '';
    if (!email || !password) {
      alert('이메일과 비밀번호 전부 입력하세요.');
      return;
    }

    const payLoad: LoginReq = { email, password };
    try {
      const data: UserInfo = await getLoginInfo(payLoad);
      setUserState(data);
      router.push('/');
    } catch (e) {
      console.error('로그인 오류', e);
      alert('로그인 중 오류가 발생했습니다. 다시 로그인해주세요');
    }
  }, [router, setUserState]);

  return (
    <>
      <div className="w-3/4 space-y-5">
        <input
          type="email"
          placeholder="ID"
          ref={emailRef}
          className="h-12 w-full border px-3"
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />
        <input
          type="password"
          placeholder="PW"
          ref={passwordRef}
          className="h-12 w-full border px-3"
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />
        <div className="flex justify-end gap-2 text-sm text-white">
          <button>아이디 찾기</button>
          <span>|</span>
          <button>비밀번호 찾기</button>
        </div>
      </div>
      <div className="flex w-3/4 flex-col items-center space-y-5 text-white">
        <button className="h-12 w-full rounded border" onClick={handleLogin}>
          로그인
        </button>
        <button className="h-12 w-full rounded border" onClick={() => router.push('/signup')}>
          회원가입
        </button>
      </div>
    </>
  );
}
