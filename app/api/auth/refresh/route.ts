import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { rotateSession } from '@/services/authService';

// POST /api/auth/refresh
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const oldRefreshToken = req.cookies.get('quizify-refresh-token')?.value;
    if (!oldRefreshToken) {
      return NextResponse.json({ message: 'Refresh token is missing' }, { status: 401 });
    }

    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null;
    const device = req.headers.get('user-agent') || null;

    const { accessToken, refreshToken } = await rotateSession(oldRefreshToken, ip, device);

    const response = NextResponse.json(
      { accessToken, response: { status: 200 } },
      { status: 200 }
    );

    response.cookies.set('quizify-refresh-token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    console.error('Refresh token rotation error:', (error as Error).message);
    const response = NextResponse.json(
      { message: (error as Error).message || 'Unauthorized' },
      { status: 401 }
    );
    response.cookies.delete('quizify-refresh-token', { path: '/' });
    return response;
  }
}
