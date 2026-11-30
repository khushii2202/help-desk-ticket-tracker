import { IUser, User } from '../models';
import { UserRole } from '../types/enums';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export class UserRepository {
  async findByEmail(
    email: string,
    includePassword = false
  ): Promise<IUser | null> {
    const query = User.findOne({ email });
    if (includePassword) {
      query.select('+password');
    }
    return query.exec();
  }

  async findById(id: string): Promise<IUser | null> {
    return User.findById(id).exec();
  }

  async create(data: CreateUserData): Promise<IUser> {
    return User.create(data);
  }

  async findAll(): Promise<IUser[]> {
    return User.find().sort({ createdAt: -1 }).exec();
  }

  async updateRole(id: string, role: UserRole): Promise<IUser | null> {
    return User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    ).exec();
  }
}

export const userRepository = new UserRepository();
