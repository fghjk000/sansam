//회원가입시 이메일 중복 확인 api
export async function checkEmailDuplication(email: string): Promise<boolean> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/emailCheck`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error('이메일 중복 확인 실패: ${res.status}');

  const result = await res.json();
  return result;
}
