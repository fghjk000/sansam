' use client';
import React, { useState, useEffect } from 'react';
import { checkEmailDuplication } from '../api/checkEmailDuplicated';

interface InformationInputProps {
  userData: {
    name: string;
    email: string;
    password: string;
    mobileNumber: string;
    salary?: string;
  };
  setUserData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      email: string;
      password: string;
      mobileNumber: string;
      salary?: string;
    }>
  >;
  setFormError?: React.Dispatch<React.SetStateAction<boolean>>;
}

const telPrefixes = ['010', '011', '016', '017', '018', '019'];

export const InformationInput = ({
  userData,
  setUserData,
  setFormError,
}: InformationInputProps) => {
  const [emailError, setEmailError] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const [prefixTel, setPrefixTel] = useState('010');
  const [middleTel, setMiddleTel] = useState('');
  const [lastTel, setLastTel] = useState('');

  const [confirmPassword, setConfirmPassword] = useState('');

  const [touchedConfirm, setTouchedConfirm] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (['name', 'email', 'password', 'salary'].includes(name)) {
      setUserData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleNumChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFn: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 4) {
      setFn(val);
    }
  };

  useEffect(() => {
    if (middleTel.length === 4 && lastTel.length === 4) {
      setUserData((prev) => ({
        ...prev,
        mobileNumber: `${prefixTel}-${middleTel}-${lastTel}`,
      }));
    } else {
      setUserData((prev) => ({
        ...prev,
        mobileNumber: '',
      }));
    }
  }, [prefixTel, middleTel, lastTel, setUserData]);

  //이메일 오류 확인
  const checkValidEmail = async () => {
    const email = userData.email;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '') {
      setEmailError('이메일을 입력해주세요.');
      return;
    }
    if (!emailRegex.test(email)) {
      setEmailError('올바른 형식의 이메일이 아닙니다.');
      return;
    }
    try {
      const res: boolean = await checkEmailDuplication(email);
      setEmailError(res ? '이미 사용 중인 이메일입니다.' : null);
    } catch {
      setEmailError('이메일 확인 중 오류가 발생했습니다.');
    }
  };

  useEffect(() => {
    if (!touchedConfirm) {
      setPwError(null);
      return;
    }
    if (!userData.password || !confirmPassword) {
      setPwError('비밀번호와 비밀번호 확인을 모두 입력해주세요.');
      return;
    }
    if (userData.password !== confirmPassword) {
      setPwError('비밀번호가 일치하지 않습니다.');
      return;
    }
    setPwError(null);
  }, [userData.password, confirmPassword, touchedConfirm]);

  useEffect(() => {
    setFormError?.(Boolean(emailError) || Boolean(pwError));
  }, [emailError, pwError, setFormError]);

  return (
    <div className="flex w-full flex-col px-4">
      <h2 className="mb-4 flex justify-center text-base font-semibold">
        회원 정보를 입력해주세요.
      </h2>
      <form className="space-y-10 text-xl" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col">
          <label htmlFor="name" className="mb-1 font-medium">
            <span className="text-red-400">* </span>이름
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={userData.name}
            onChange={handleChange}
            required
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="email" className="mb-1">
            <span className="text-red-400">* </span>이메일
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={userData.email}
            onChange={handleChange}
            onBlur={checkValidEmail}
            required
            className="rounded border border-gray-300 px-3 py-2"
          />
          {emailError && <p className="mt-3 text-lg text-red-500">{emailError}</p>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="name" className="mb-1 font-medium">
            <span className="text-red-400">* </span>전화번호
          </label>
          <div className="flex gap-2">
            <select
              className="rounded border border-gray-300 p-2"
              value={prefixTel}
              onChange={(e) => setPrefixTel(e.target.value)}
            >
              {telPrefixes.map((val) => (
                <option key={val}>{val}</option>
              ))}
            </select>
            <span className="self-center text-gray-500">-</span>
            <input
              type="text"
              inputMode="numeric"
              value={middleTel}
              onChange={(e) => handleNumChange(e, setMiddleTel)}
              required
              className="rounded border border-gray-300 px-3 py-2"
            />
            <span className="self-center text-gray-500">-</span>
            <input
              type="tel"
              inputMode="numeric"
              name="mobileNumber"
              value={lastTel}
              onChange={(e) => handleNumChange(e, setLastTel)}
              required
              className="rounded border border-gray-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <label htmlFor="password" className="mb-1 font-medium">
            <span className="text-red-400">* </span>비밀번호
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={userData.password}
            onChange={handleChange}
            required
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="confirmPassword" className="mb-1 font-medium">
            <span className="text-red-400">* </span> 비밀번호 확인
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setTouchedConfirm(true)}
            required
            className="rounded border border-gray-300 px-3 py-2"
          />
          {pwError && <p className="mt-3 text-lg text-red-500">{pwError}</p>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="salary" className="mb-1 font-medium">
            연봉 (미입력시 채팅방 참여에 제한이 있을 수 있습니다.)
          </label>
          <input
            type="text"
            id="salary"
            name="salary"
            value={userData.salary}
            onChange={handleChange}
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>
      </form>
    </div>
  );
};
