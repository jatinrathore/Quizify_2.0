import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Session } from '../models/session';
import { User } from '../models/user';

const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const createSession = async (userId: string, refreshToken: string, ip: string | null, device: string | null) => {
  const refreshTokenHash = hashToken(refreshToken);
  const decoded = jwt.decode(refreshToken) as { exp: number };
  const expiresAt = new Date(decoded.exp * 1000);

  const session = new Session({
    userId,
    refreshTokenHash,
    ip,
    device,
    expiresAt,
  });

  await session.save();
  return session;
};

const rotateSession = async (oldRefreshToken: string, ip: string | null, device: string | null) => {
  const refreshSecret = process.env.JWT_REFRESH_PRIVATE_KEY || process.env.JWT_PRIVATE_KEY!;

  let decoded: { userId: string };
  try {
    decoded = jwt.verify(oldRefreshToken, refreshSecret) as { userId: string };
  } catch {
    throw new Error('Invalid or expired refresh token');
  }

  const { userId } = decoded;

  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User no longer exists');
  }

  const oldHash = hashToken(oldRefreshToken);
  const existingSession = await Session.findOne({ refreshTokenHash: oldHash });

  if (!existingSession) {
    await Session.deleteMany({ userId });
    throw new Error('Refresh token has been revoked or reused');
  }

  await Session.findByIdAndDelete(existingSession._id);

  const newAccessToken = user.generateAccessToken();
  const newRefreshToken = user.generateRefreshToken();

  await createSession(userId, newRefreshToken, ip, device);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user,
  };
};

const revokeSession = async (refreshToken: string) => {
  const hash = hashToken(refreshToken);
  await Session.findOneAndDelete({ refreshTokenHash: hash });
};

export { createSession, rotateSession, revokeSession, hashToken };
