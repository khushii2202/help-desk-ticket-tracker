import { Types } from 'mongoose';
import { IRefreshToken, RefreshToken } from '../models';

export interface CreateRefreshTokenData {
  user: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
}

export class RefreshTokenRepository {
  async create(data: CreateRefreshTokenData): Promise<IRefreshToken> {
    return RefreshToken.create(data);
  }

  async findValidByTokenHash(tokenHash: string): Promise<IRefreshToken | null> {
    return RefreshToken.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).exec();
  }

  async revokeById(id: Types.ObjectId | string): Promise<void> {
    await RefreshToken.findByIdAndUpdate(id, { revokedAt: new Date() }).exec();
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await RefreshToken.findOneAndUpdate(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() }
    ).exec();
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
