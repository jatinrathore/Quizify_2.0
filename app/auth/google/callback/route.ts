import { NextRequest, NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import connectDb from '@/lib/db';
import { User } from '@/models/user';
import { createSession } from '@/services/authService';

// GET /auth/google/callback
export async function GET(req: NextRequest) {
  const clientUrl = process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000';

  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(`${clientUrl}/?error=no_code`);
    }

    const clientId = process.env.CLIENT_ID!;
    const clientSecret = process.env.CLIENT_SECRET!;
    const redirectUri = `${clientUrl}/auth/google/callback`;

    const oAuth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    // Verify the ID token to get user info
    const ticket = await oAuth2Client.verifyIdToken({
      idToken: tokens.id_token!,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return NextResponse.redirect(`${clientUrl}/?error=invalid_token`);
    }

    await connectDb();

    let user = await User.findOne({ email: payload.email });

    if (!user) {
      // Create a new user from Google profile
      user = new User({
        name: payload.name || payload.email.split('@')[0],
        email: payload.email,
        password: `Google_${Math.random().toString(36).slice(-8)}@1`,
        verified: true,
      });
      await user.save();
    } else if (!user.verified) {
      user.verified = true;
      await user.save();
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null;
    const device = req.headers.get('user-agent') || null;

    await createSession(String(user._id), refreshToken, ip, device);

    // Redirect to client with token in query param (client will store it)
    const redirectUrl = new URL('/', clientUrl);
    redirectUrl.searchParams.set('token', accessToken);

    const response = NextResponse.redirect(redirectUrl.toString());
    response.cookies.set('quizify-refresh-token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    return NextResponse.redirect(`${clientUrl}/?error=oauth_failed`);
  }
}
