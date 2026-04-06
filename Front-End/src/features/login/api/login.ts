import { UserInfo, LoginReq } from '@/types/user';

export const getLoginInfo = async (payLoad: LoginReq): Promise<UserInfo> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payLoad),
    credentials: 'include',
  });

  if (!res.ok) throw new Error('로그인 정보 가져오기 실패');

  const result: UserInfo = await res.json();
  return result;
};
