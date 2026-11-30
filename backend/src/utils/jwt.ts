import crypto from 'crypto';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRole } from '../types/enums';
import { AppError } from './AppError';

export interface AccessTokenPayload extends JwtPayload {
  userId: string;
  role: UserRole;
}

export interface RefreshTokenPayload extends JwtPayload {
  userId: string;
  tokenId: string;
}

export const signAccessToken = (userId: string, role: UserRole): string => {
  return jwt.sign({ userId, role }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
  });
};

export const signRefreshToken = (userId: string): string => {
  const tokenId = crypto.randomUUID();
  return jwt.sign({ userId, tokenId }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    if (typeof decoded === 'string' || !decoded.userId) {
      throw AppError.unauthorized('Invalid access token');
    }
    return decoded as AccessTokenPayload;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Access token has expired');
    }
    throw AppError.unauthorized('Invalid access token');
  }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const decoded = jwt.verify(token, env.jwtRefreshSecret);
    if (typeof decoded === 'string' || !decoded.userId) {
      throw AppError.unauthorized('Invalid refresh token');
    }
    return decoded as RefreshTokenPayload;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Refresh token has expired');
    }
    throw AppError.unauthorized('Invalid refresh token');
  }
};

export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const getTokenExpiryDate = (token: string): Date => {
  const decoded = jwt.decode(token) as JwtPayload | null;
  if (decoded?.exp) {
    return new Date(decoded.exp * 1000);
  }
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
};
