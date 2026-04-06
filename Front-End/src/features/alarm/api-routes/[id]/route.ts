import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const notificationId = parseInt(params.id);

  if (isNaN(notificationId)) {
    return NextResponse.json({ error: '유효하지 않은 알림 ID입니다.' }, { status: 400 });
  }

  console.log(`알림 ${notificationId} 삭제 완료`);

  return NextResponse.json({
    success: true,
    message: '알림이 삭제되었습니다.',
  });
}
