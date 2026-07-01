import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { User } from '@/models/user';
import { ResetToken } from '@/models/resetToken';
import { createRandomBytes } from '@/util/helper';
import { sendEmail, generateResetPasswordTemplate } from '@/util/mail';

// POST /api/users/forgot-password
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { message: 'Please enter your email address.', response: { status: 400 } },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { message: 'No account found with this email address.', response: { status: 404 } },
        { status: 404 }
      );
    }

    const token = await ResetToken.findOne({ owner: user._id });
    if (token) {
      return NextResponse.json(
        {
          message: 'A reset link was already sent. Please check your email or try again in one hour.',
          response: { status: 409 },
        },
        { status: 409 }
      );
    }

    const randomBytes = await createRandomBytes();
    const resetToken = new ResetToken({ owner: user._id, resetToken: randomBytes });
    await resetToken.save();

    const clientUrl = process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000';
    const url = `${clientUrl}/reset-password?token=${randomBytes}&id=${user._id}`;

    await sendEmail(user.email, 'Reset Password Request', generateResetPasswordTemplate(url));

    return NextResponse.json(
      { message: 'Password reset link has been sent to your email.', response: { status: 200 } },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}
