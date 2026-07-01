import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { revokeSession } from '@/services/authService';

// POST /api/auth/logout
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const refreshToken = req.cookies.get('quizify-refresh-token')?.value;
    if (refreshToken) {
      await revokeSession(refreshToken);
    }

    const response = NextResponse.json({ message: 'Logged out successfully' }, { status: 200 });
    response.cookies.delete('quizify-refresh-token', { path: '/' });
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ message: 'Logout failed' }, { status: 500 });
  }
}
