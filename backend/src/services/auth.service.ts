import { IUser } from '../models';
import { refreshTokenRepository, userRepository } from '../repositories';
import { UserRole } from '../types/enums';
import { AppError } from '../utils/AppError';
import {
  getTokenExpiryDate,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UserDTO {
  _id: IUser['_id'];
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthTokensResult {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface AuthResult extends AuthTokensResult {
  user: UserDTO;
}

export class AuthService {
  formatUser(user: IUser): UserDTO {
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  private async issueTokens(user: IUser): Promise<AuthTokensResult> {
    const userId = user._id.toString();
    const accessToken = signAccessToken(userId, user.role);
    const refreshToken = signRefreshToken(userId);
    const refreshTokenExpiresAt = getTokenExpiryDate(refreshToken);

    await refreshTokenRepository.create({
      user: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshTokenExpiresAt,
    });

    return { accessToken, refreshToken, refreshTokenExpiresAt };
  }

  async signup(input: SignupInput): Promise<UserDTO> {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      throw AppError.conflict('Email is already registered');
    }

    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password: input.password,
      role: UserRole.EMPLOYEE,
    });

    return this.formatUser(user);
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await userRepository.findByEmail(input.email, true);
    if (!user || !(await user.comparePassword(input.password))) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const tokens = await this.issueTokens(user);

    return {
      user: this.formatUser(user),
      ...tokens,
    };
  }

  async refresh(refreshToken?: string): Promise<AuthResult> {
    if (!refreshToken) {
      throw AppError.unauthorized('Refresh token is missing');
    }

    const payload = verifyRefreshToken(refreshToken);
    const tokenHash = hashToken(refreshToken);

    const storedToken =
      await refreshTokenRepository.findValidByTokenHash(tokenHash);
    if (!storedToken) {
      throw AppError.unauthorized('Refresh token is invalid or has been revoked');
    }

    const user = await userRepository.findById(payload.userId);
    if (!user) {
      throw AppError.unauthorized('User belonging to this token no longer exists');
    }

    await refreshTokenRepository.revokeById(storedToken._id);
    const tokens = await this.issueTokens(user);

    return {
      user: this.formatUser(user),
      ...tokens,
    };
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const tokenHash = hashToken(refreshToken);
    await refreshTokenRepository.revokeByTokenHash(tokenHash);
  }
}

export const authService = new AuthService();
