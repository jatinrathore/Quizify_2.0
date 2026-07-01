import { NextRequest, NextResponse } from 'next/server';
import { isValidObjectId } from 'mongoose';
import connectDb from '@/lib/db';
import { User } from '@/models/user';
import { OtpVerification } from '@/models/otpVerification';
import { sendEmail, generateVerifyTemplate } from '@/util/mail';

// POST /api/users/verify-email
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const { userId, otp } = await req.json();

    if (!userId || !otp) {
      return NextResponse.json(
        { message: 'Please provide both User ID and OTP.', response: { status: 400 } },
        { status: 400 }
      );
    }

    if (!isValidObjectId(userId)) {
      return NextResponse.json(
        { message: 'Invalid verification link. Please request a new one.', response: { status: 400 } },
        { status: 400 }
      );
    }

    const user = await User.findOne({ _id: userId });
    if (!user) {
      return NextResponse.json(
        { message: "We couldn't find your account. Please sign up again.", response: { status: 404 } },
        { status: 404 }
      );
    }

    const tokenOwner = await OtpVerification.findOne({ owner: user._id });
    if (!tokenOwner) {
      return NextResponse.json(
        { message: 'Verification code has expired. Please request a new one.', response: { status: 404 } },
        { status: 404 }
      );
    }

    const isMatched = await tokenOwner.compareToken(otp);
    if (!isMatched) {
      return NextResponse.json(
        { message: 'Incorrect OTP. Please check and try again.', response: { status: 401 } },
        { status: 401 }
      );
    }

    user.verified = true;
    await OtpVerification.findByIdAndDelete(tokenOwner._id);
    await user.save();

    await sendEmail(user.email, 'Your Email Address is Verified', generateVerifyTemplate(user.name));

    return NextResponse.json(
      { message: 'Email verified successfully! You can now log in.', response: { status: 200 } },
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
