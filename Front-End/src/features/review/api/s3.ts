import { PresignedRes } from '@/types/s3';

export const getPresignedUrl = async (file: File): Promise<PresignedRes> => {
  const payload = {
    fileName: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
  };

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/s3/presigned-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error('프리사인 URL 발급 실패');

  const result = await res.json();

  // 백엔드 Float → JS number로 변환
  return {
    url: result.url as string,
    accessUrl: result.accessUrl as string,
    fileName: result.fileName as string,
    size: Number(result.size),
  };
};

export const putFileToS3 = async (presignedUrl: string, file: File): Promise<void> => {
  const res = await fetch(presignedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`S3 업로드 실패: ${res.status} ${msg}`);
  }

  // const result = await res.json();
  // return result;
};

export const uploadImageToS3Direct = async (file: File): Promise<string> => {
  const { url, accessUrl } = await getPresignedUrl(file);
  await putFileToS3(url, file);
  return accessUrl;
};
