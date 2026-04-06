import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    // 실제로는 데이터베이스에서 해당 사용자의 모든 읽지 않은 알림을 읽음 처리
    // await prisma.notification.updateMany({
    //   where: {
    //     userId: session.user.id,
    //     isRead: false
    //   },
    //   data: {
    //     isRead: true,
    //     readAt: new Date()
    //   }
    // });

    // 더미 데이터에서는 성공으로 처리
    console.log('모든 알림 읽음 처리 완료');

    return NextResponse.json({
      success: true,
      message: '모든 알림이 읽음 처리되었습니다.',
    });
  } catch (error) {
    console.error('전체 알림 읽음 처리 오류:', error);
    return NextResponse.json(
      { error: '전체 알림 읽음 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
