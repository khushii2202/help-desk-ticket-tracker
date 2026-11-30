import { z } from 'zod';
import { FieldErrors } from './validateSchema';

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  description: z.string().trim().min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high']),
});

export type CreateTicketFormValues = z.infer<typeof createTicketSchema>;
export type CreateTicketFormErrors = FieldErrors<CreateTicketFormValues>;

export const addCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(2000, 'Comment cannot exceed 2000 characters'),
});

export type AddCommentFormValues = z.infer<typeof addCommentSchema>;
export type AddCommentFormErrors = FieldErrors<AddCommentFormValues>;
