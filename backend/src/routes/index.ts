import { Request, Response, Router } from 'express';
import { sendSuccess } from '../utils/apiResponse';
import authRoutes from './auth.routes';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  sendSuccess(res, {
    message: 'Support Ticket Tracker API is running',
  });
});

router.use('/auth', authRoutes);

export default router;
