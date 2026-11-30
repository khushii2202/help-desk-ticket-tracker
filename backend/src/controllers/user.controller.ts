import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await userService.listUsers();

  sendSuccess(res, {
    message: 'Users fetched successfully',
    data: {
      users: users.map((u) => authService.formatUser(u)),
    },
  });
});

export const updateUserRole = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    const updatedUser = await userService.updateUserRole(
      req.user,
      String(req.params.id),
      req.body.role
    );

    sendSuccess(res, {
      message: 'User role updated successfully',
      data: {
        user: authService.formatUser(updatedUser),
      },
    });
  }
);
