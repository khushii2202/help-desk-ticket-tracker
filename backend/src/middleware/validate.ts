import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

const formatZodErrors = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));

export const validate =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        AppError.badRequest(
          'Validation failed',
          formatZodErrors(result.error.issues)
        )
      );
    }

    req.body = result.data;
    next();
  };

export const validateQuery =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(
        AppError.badRequest(
          'Invalid query parameters',
          formatZodErrors(result.error.issues)
        )
      );
    }

    res.locals.validatedQuery = result.data;
    next();
  };

export const validateParams =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(
        AppError.badRequest(
          'Invalid route parameters',
          formatZodErrors(result.error.issues)
        )
      );
    }

    next();
  };
