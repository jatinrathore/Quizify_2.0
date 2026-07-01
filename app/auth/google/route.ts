import { NextResponse } from 'next/server';

// GET /auth/google – Redirect to Google OAuth
export async function GET() {
  const clientId = process.env.CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_CLIENT_URL}/auth/google/callback`;
  const scope = 'email profile';

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', clientId!);
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', scope);
  googleAuthUrl.searchParams.set('access_type', 'offline');
  googleAuthUrl.searchParams.set('prompt', 'select_account');

  return NextResponse.redirect(googleAuthUrl.toString());
}
