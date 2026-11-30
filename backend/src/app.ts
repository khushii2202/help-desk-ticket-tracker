import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { sendSuccess } from './utils/apiResponse';

const app: Application = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req: Request, res: Response) => {
  sendSuccess(res, {
    message: 'Support Ticket Tracker API is running',
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
