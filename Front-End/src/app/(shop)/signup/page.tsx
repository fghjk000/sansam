'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiChevronRight } from 'react-icons/fi';
import { Agreement } from '@/features/signup/components/Agreement';
import { InformationInput } from '@/features/signup/components/InformationInput';
import { SignupCompletion } from '@/features/signup/components/SignupCompletion';

interface UserData {
  name: string;
  email: string;
  password: string;
  mobileNumber: string;
  salary?: string;
}

type Agreements = {
  terms: boolean;
  privacy: boolean;
  marketing: boolean;
  sms: boolean;
};

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState(false);

  const [emailAgree, setEmailAgree] = useState(false);
  const [agreements, setAgreements] = useState<Agreements>({
    terms: false,
    privacy: false,
    marketing: false,
    sms: false,
  });

  const [userData, setUserData] = useState<UserData>({
    email: '',
    password: '',
    name: '',
    mobileNumber: '',
    salary: '',
  });

  const handleSubmit = async () => {
    if (step === 0) {
      const requiredAgreed = agreements.terms && agreements.privacy && agreements.marketing;
      if (!requiredAgreed) {
        alert('필수 약관에 모두 동의해주세요.');
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      const missing =
        !userData.name?.trim() ||
        !userData.email?.trim() ||
        !userData.password?.trim() ||
        !userData.mobileNumber?.trim();

      if (missing) {
        alert('필수 정보를 모두 입력해 주세요.');
        return;
      }

      if (formError) {
        alert('올바른 정보를 입력해주세요.');
        return;
      }

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...userData,
            salary: userData.salary ? parseInt(userData.salary, 10) : undefined,
            mobileNumber: userData.mobileNumber.replace(/-/g, ''),
            emailAgree,
          }),
        });

        if (!res.ok) {
          if (res.status === 409) {
            const data = await res.json().catch(() => ({}) as any);
            alert(data?.message ?? '이미 가입된 이메일입니다.');
          } else {
            alert('회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.');
          }
          return;
        }

        setStep(2);
      } catch (error) {
        console.log('회원가입에 실패했습니다.', error);
        alert('회원가입에 실패했습니다.');
      }
      return;
    }

    setStep(step + 1);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-15">
      <h1 className="text-2xl">JOIN</h1>
      <div className="flex flex-row items-center gap-15">
        <h1 className={step === 0 ? 'font-bold text-[#c4a75a]' : ''}>1. 약관동의</h1>
        <FiChevronRight className="text-2xl" />
        <h1 className={step === 1 ? 'font-bold text-[#c4a75a]' : ''}>2. 정보입력</h1>
        <FiChevronRight className="text-2xl" />
        <h1 className={step === 2 ? 'font-bold text-[#c4a75a]' : ''}>3. 가입완료</h1>
      </div>

      <div className="w-3/5">
        {step === 0 ? (
          <Agreement
            agreements={agreements}
            setAgreements={setAgreements}
            emailAgree={emailAgree}
            setEmailAgree={setEmailAgree}
          />
        ) : step === 1 ? (
          <InformationInput
            userData={userData}
            setUserData={setUserData}
            setFormError={setFormError}
          />
        ) : (
          <SignupCompletion />
        )}
      </div>

      {step !== 2 ? (
        <div className="flex h-10 w-3/5 flex-row justify-between gap-2">
          <button
            className="w-1/2 border"
            onClick={() => {
              if (step > 0) {
                setStep(step - 1);
              } else {
                router.push('/login');
              }
            }}
          >
            취소
          </button>
          <button className="w-1/2 border" onClick={() => handleSubmit()}>
            확인
          </button>
        </div>
      ) : (
        <div className="flex h-10 w-3/5 flex-row justify-between gap-2">
          <button className="h-10 w-1/2 border" onClick={() => router.push('/')}>
            홈으로
          </button>
          <button className="h-10 w-1/2 border" onClick={() => router.push('/login')}>
            로그인
          </button>
        </div>
      )}
    </div>
  );
}
