import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { User, validateUser } from '@/models/user';
import { OtpVerification } from '@/models/otpVerification';
import { generateOTP, generateTemplate, sendEmail } from '@/util/mail';

// POST /api/users – Register
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const body = await req.json();
    const { error } = validateUser(body);
    if (error) {
      return NextResponse.json({ message: error.details[0].message }, { status: 400 });
    }

    let user = await User.findOne({ email: body.email });
    if (user) {
      return NextResponse.json(
        { message: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }

    user = new User({
      name: body.name,
      email: body.email,
      password: body.password,
    });

    const OTP = generateOTP();
    const otpVerifyToken = new OtpVerification({
      owner: user._id,
      otpToken: OTP,
    });

    await otpVerifyToken.save();
    user = await user.save();

    await sendEmail(user.email, 'Activate Your Account - Verify Your Email', generateTemplate(OTP));

    return NextResponse.json(
      {
        message: 'Account created successfully! Please check your email to verify.',
        response: { status: 201 },
        userId: user._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}
