import { Router } from 'express';
import {
  addComment,
  assignTicketToSelf,
  createTicket,
  deleteTicket,
  getTicketById,
  listTickets,
  updateTicketStatus,
} from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middleware/auth';
import {
  validate,
  validateParams,
  validateQuery,
} from '../middleware/validate';
import { UserRole } from '../types/enums';
import {
  addCommentSchema,
  createTicketSchema,
  listTicketsQuerySchema,
  objectIdParamSchema,
  updateTicketStatusSchema,
} from '../validators/ticket.validator';

const router = Router();

router.use(authenticate);

router.post('/', validate(createTicketSchema), createTicket);
router.get('/', validateQuery(listTicketsQuerySchema), listTickets);
router.get('/:id', validateParams(objectIdParamSchema), getTicketById);
router.patch(
  '/:id/status',
  authorize(UserRole.AGENT, UserRole.ADMIN),
  validateParams(objectIdParamSchema),
  validate(updateTicketStatusSchema),
  updateTicketStatus
);
router.patch(
  '/:id/assign',
  authorize(UserRole.AGENT, UserRole.ADMIN),
  validateParams(objectIdParamSchema),
  assignTicketToSelf
);
router.delete('/:id', validateParams(objectIdParamSchema), deleteTicket);
router.post(
  '/:id/comments',
  validateParams(objectIdParamSchema),
  validate(addCommentSchema),
  addComment
);

export default router;
