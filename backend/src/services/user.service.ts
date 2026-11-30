import { IUser } from '../models';
import { userRepository } from '../repositories';
import { UserRole } from '../types/enums';
import { AppError } from '../utils/AppError';

export class UserService {
  async listUsers(): Promise<IUser[]> {
    return userRepository.findAll();
  }

  async updateUserRole(
    currentAdmin: IUser,
    targetUserId: string,
    role: UserRole
  ): Promise<IUser> {
    if (currentAdmin._id.toString() === targetUserId) {
      throw AppError.badRequest('You cannot change your own role');
    }

    const updatedUser = await userRepository.updateRole(targetUserId, role);
    if (!updatedUser) {
      throw AppError.notFound('User not found');
    }

    return updatedUser;
  }
}

export const userService = new UserService();
