import { z } from 'zod';
import { TicketPriority, TicketStatus } from '../types/enums';

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
});

export const createTicketSchema = z.object({
  title: z
    .string({ message: 'Title is required' })
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  description: z
    .string({ message: 'Description is required' })
    .trim()
    .min(1, 'Description is required'),
  priority: z
    .enum([TicketPriority.LOW, TicketPriority.MEDIUM, TicketPriority.HIGH])
    .optional()
    .default(TicketPriority.MEDIUM),
});

export const listTicketsQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z
    .enum([
      TicketStatus.OPEN,
      TicketStatus.IN_PROGRESS,
      TicketStatus.RESOLVED,
      TicketStatus.CLOSED,
    ])
    .optional(),
  priority: z
    .enum([TicketPriority.LOW, TicketPriority.MEDIUM, TicketPriority.HIGH])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(
    [
      TicketStatus.OPEN,
      TicketStatus.IN_PROGRESS,
      TicketStatus.RESOLVED,
      TicketStatus.CLOSED,
    ],
    { message: 'Invalid ticket status' }
  ),
});

export const addCommentSchema = z.object({
  content: z
    .string({ message: 'Comment content is required' })
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(2000, 'Comment cannot exceed 2000 characters'),
});
