import { NextRequest, NextResponse } from 'next/server';
import Joi from 'joi';
import bcrypt from 'bcrypt';
import connectDb from '@/lib/db';
import { User } from '@/models/user';
import { createSession, rotateSession, revokeSession } from '@/services/authService';

// POST /api/auth – Login
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const body = await req.json();
    const { error } = validateUser(body);
    if (error) {
      return NextResponse.json({ message: error.details[0].message }, { status: 400 });
    }

    const user = await User.findOne({ email: body.email });
    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email or password. Please check your credentials.' },
        { status: 401 }
      );
    }

    if (!user.verified) {
      return NextResponse.json(
        { message: 'Please verify your email before logging in.', userId: user._id },
        { status: 403 }
      );
    }

    const validPassword = await bcrypt.compare(body.password, user.password);
    if (!validPassword) {
      return NextResponse.json(
        { message: 'Invalid email or password. Please check your credentials.' },
        { status: 401 }
      );
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null;
    const device = req.headers.get('user-agent') || null;

    await createSession(String(user._id), refreshToken, ip, device);

    const response = NextResponse.json(
      { data: accessToken, message: 'Logged in successfully!', response: { status: 200 } },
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
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}

function validateUser(user: unknown) {
  const schema = Joi.object({
    email: Joi.string().required().min(15).max(255).email().label('Email').messages({
      'string.empty': 'Email address is required',
      'string.email': 'Please enter a valid email address',
      'string.min': 'Email must be at least {#limit} characters',
      'any.required': 'Email address is required',
    }),
    password: Joi.string().required().min(8).max(255).label('Password').messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least {#limit} characters',
      'any.required': 'Password is required',
    }),
  });
  return schema.validate(user);
}
