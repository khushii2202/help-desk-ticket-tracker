import { User, UserRole } from '../types/auth.types';
import { makeRequest } from './makeRequest';

export const userApi = {
  listUsers: () =>
    makeRequest<{ users: User[] }>({
      url: '/users',
      method: 'GET',
    }),

  updateUserRole: (id: string, role: UserRole) =>
    makeRequest<{ user: User }>({
      url: `/users/${id}/role`,
      method: 'PATCH',
      data: { role },
    }),
};
