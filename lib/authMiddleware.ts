import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

export interface AuthUser {
  userId: string;
  email: string;
}

export function authenticateRequest(req: NextRequest): AuthUser {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    throw new Error('Access Denied! Authorization header is missing.');
  }

  const token = authHeader.replace('Bearer ', '');
  if (!token) {
    throw new Error('Access Denied! Token is not provided.');
  }

  const decoded = jwt.verify(token, process.env.JWT_PRIVATE_KEY!) as AuthUser;
  return decoded;
}
