import { UserRole } from './auth.types';

export type TicketPriority = 'low' | 'medium' | 'high';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface TicketUserRef {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: TicketUserRef;
  assignedTo: TicketUserRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketComment {
  _id: string;
  ticket: string;
  author: TicketUserRef;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketPayload {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface ListTicketsParams {
  search?: string;
  status?: TicketStatus | '';
  priority?: TicketPriority | '';
  page?: number;
  limit?: number;
}

export interface ListTicketsResponseData {
  tickets: Ticket[];
}
