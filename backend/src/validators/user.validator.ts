import { z } from 'zod';
import { UserRole } from '../types/enums';

export const updateUserRoleSchema = z.object({
  role: z.enum([UserRole.EMPLOYEE, UserRole.AGENT, UserRole.ADMIN], {
    message: 'Role must be employee, agent, or admin',
  }),
});
