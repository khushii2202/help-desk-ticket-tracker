import { Router } from 'express';
import { listUsers, updateUserRole } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate, validateParams } from '../middleware/validate';
import { UserRole } from '../types/enums';
import { objectIdParamSchema } from '../validators/ticket.validator';
import { updateUserRoleSchema } from '../validators/user.validator';

const router = Router();

router.use(authenticate, authorize(UserRole.ADMIN));

router.get('/', listUsers);
router.patch(
  '/:id/role',
  validateParams(objectIdParamSchema),
  validate(updateUserRoleSchema),
  updateUserRole
);

export default router;
