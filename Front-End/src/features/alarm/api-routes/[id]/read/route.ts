import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    const notificationId = parseInt(params.id);

    if (isNaN(notificationId)) {
      return NextResponse.json({ error: '유효하지 않은 알림 ID입니다.' }, { status: 400 });
    }

    // 실제로는 데이터베이스에서 해당 알림을 찾아서 읽음 처리
    // const notification = await prisma.notification.findUnique({
    //   where: { id: notificationId, userId: session.user.id }
    // });

    // if (!notification) {
    //   return NextResponse.json(
    //     { error: '알림을 찾을 수 없습니다.' },
    //     { status: 404 }
    //   );
    // }

    // await prisma.notification.update({
    //   where: { id: notificationId },
    //   data: { isRead: true, readAt: new Date() }
    // });

    // 더미 데이터에서는 성공으로 처리
    console.log(`알림 ${notificationId} 읽음 처리 완료`);

    return NextResponse.json({
      success: true,
      message: '알림이 읽음 처리되었습니다.',
    });
  } catch (error) {
    console.error('알림 읽음 처리 오류:', error);
    return NextResponse.json({ error: '알림 읽음 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
