import { Response } from 'express';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiSuccessOptions<T> {
  statusCode?: number;
  message?: string;
  data?: T;
  meta?: PaginationMeta | Record<string, unknown>;
}

export interface ApiErrorOptions {
  statusCode?: number;
  message: string;
  errors?: unknown;
  stack?: string;
}

export const sendSuccess = <T>(
  res: Response,
  {
    statusCode = 200,
    message = 'Success',
    data,
    meta,
  }: ApiSuccessOptions<T> = {}
): Response => {
  const payload: Record<string, unknown> = {
    success: true,
    message,
  };

  if (data !== undefined) {
    payload.data = data;
  }

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  { statusCode = 500, message, errors, stack }: ApiErrorOptions
): Response => {
  const payload: Record<string, unknown> = {
    success: false,
    message,
  };

  if (errors !== undefined) {
    payload.errors = errors;
  }

  if (stack !== undefined) {
    payload.stack = stack;
  }

  return res.status(statusCode).json(payload);
};
