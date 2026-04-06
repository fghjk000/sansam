import { NextRequest, NextResponse } from 'next/server';

// 더미 설정 데이터 (실제로는 데이터베이스에서 조회)
const dummySettings = {
  payment: true,
  finance: true,
  benefit: false,
};

export async function GET(request: NextRequest) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    // 실제로는 데이터베이스에서 사용자의 알림 설정 조회
    // const settings = await prisma.userNotificationSettings.findUnique({
    //   where: { userId: session.user.id }
    // });

    return NextResponse.json(dummySettings);
  } catch (error) {
    console.error('알림 설정 조회 오류:', error);
    return NextResponse.json({ error: '알림 설정 조회 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    const body = await request.json();
    const { payment, finance, benefit } = body;

    // 입력값 검증
    if (
      typeof payment !== 'boolean' ||
      typeof finance !== 'boolean' ||
      typeof benefit !== 'boolean'
    ) {
      return NextResponse.json({ error: '유효하지 않은 설정값입니다.' }, { status: 400 });
    }

    // 실제로는 데이터베이스에서 사용자의 알림 설정 업데이트
    // await prisma.userNotificationSettings.upsert({
    //   where: { userId: session.user.id },
    //   update: { payment, finance, benefit },
    //   create: {
    //     userId: session.user.id,
    //     payment,
    //     finance,
    //     benefit
    //   }
    // });

    // 더미 데이터에서는 성공으로 처리
    console.log('알림 설정 업데이트:', { payment, finance, benefit });

    return NextResponse.json({
      success: true,
      message: '알림 설정이 업데이트되었습니다.',
      settings: { payment, finance, benefit },
    });
  } catch (error) {
    console.error('알림 설정 업데이트 오류:', error);
    return NextResponse.json(
      { error: '알림 설정 업데이트 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
