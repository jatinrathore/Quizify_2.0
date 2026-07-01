import { NextRequest, NextResponse } from 'next/server';
import { isValidObjectId } from 'mongoose';
import bcrypt from 'bcrypt';
import connectDb from '@/lib/db';
import { User } from '@/models/user';
import { ResetToken } from '@/models/resetToken';
import { sendEmail, generateSuccessTemplate } from '@/util/mail';

// POST /api/users/reset-password?token=...&id=...
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    const id = searchParams.get('id');

    // Validate token and id
    if (!token || !id) {
      return NextResponse.json({ message: 'Access Denied! Token or Id is not provided' }, { status: 401 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({ message: 'Invalid id!' }, { status: 400 });
    }

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ message: 'User not found!' }, { status: 404 });
    }

    const resetToken = await ResetToken.findOne({ owner: user._id });
    if (!resetToken) {
      return NextResponse.json({ message: 'Reset Token not found!' }, { status: 404 });
    }

    const isValid = await resetToken.compareToken(token);
    if (!isValid) {
      return NextResponse.json({ message: 'Reset Token is not valid!' }, { status: 401 });
    }

    // Now handle the actual password reset
    const { password } = await req.json();

    if (!password) {
      return NextResponse.json({ message: 'Please enter a new password.' }, { status: 400 });
    }

    const isSamePassword = await bcrypt.compare(password, user.password);
    if (isSamePassword) {
      return NextResponse.json(
        { message: 'New password must be different from your current password.' },
        { status: 400 }
      );
    }

    if (password.trim().length < 8) {
      return NextResponse.json(
        { message: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    user.password = password.trim();
    await user.save();

    await ResetToken.findOneAndDelete({ owner: user._id });
    await sendEmail(user.email, 'Password Reset Successfully', generateSuccessTemplate());

    return NextResponse.json(
      { message: 'Password has been reset successfully!', response: { status: 200 } },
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
