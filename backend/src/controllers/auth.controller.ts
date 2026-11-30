import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import {
  clearRefreshTokenCookie,
  REFRESH_TOKEN_COOKIE_NAME,
  setRefreshTokenCookie,
} from '../utils/cookie';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.signup(req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: {
      user,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } =
    await authService.login(req.body);

  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);

  sendSuccess(res, {
    message: 'Logged in successfully',
    data: {
      user,
      accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const incomingRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
    | string
    | undefined;

  const { user, accessToken, refreshToken, refreshTokenExpiresAt } =
    await authService.refresh(incomingRefreshToken);

  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);

  sendSuccess(res, {
    message: 'Token refreshed successfully',
    data: {
      user,
      accessToken,
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const incomingRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
    | string
    | undefined;

  await authService.logout(incomingRefreshToken);
  clearRefreshTokenCookie(res);

  sendSuccess(res, {
    message: 'Logged out successfully',
  });
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw AppError.unauthorized('Authentication required');
  }

  sendSuccess(res, {
    message: 'User profile fetched successfully',
    data: {
      user: authService.formatUser(req.user),
    },
  });
});
