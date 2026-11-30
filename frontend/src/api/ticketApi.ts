import {
  CreateTicketPayload,
  ListTicketsParams,
  ListTicketsResponseData,
  Ticket,
  TicketComment,
  TicketStatus,
} from '../types/ticket.types';
import { makeRequest } from './makeRequest';

export interface TicketDetailsResponseData {
  ticket: Ticket;
  comments: TicketComment[];
}

export const ticketApi = {
  listTickets: (params: ListTicketsParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params.search?.trim()) cleanParams.search = params.search.trim();
    if (params.status) cleanParams.status = params.status;
    if (params.priority) cleanParams.priority = params.priority;
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;

    return makeRequest<ListTicketsResponseData>({
      url: '/tickets',
      method: 'GET',
      params: cleanParams,
    });
  },

  createTicket: (payload: CreateTicketPayload) =>
    makeRequest<{ ticket: Ticket }>({
      url: '/tickets',
      method: 'POST',
      data: payload,
    }),

  getTicketById: (id: string) =>
    makeRequest<TicketDetailsResponseData>({
      url: `/tickets/${id}`,
      method: 'GET',
    }),

  updateTicketStatus: (id: string, status: TicketStatus) =>
    makeRequest<{ ticket: Ticket }>({
      url: `/tickets/${id}/status`,
      method: 'PATCH',
      data: { status },
    }),

  assignTicketToSelf: (id: string) =>
    makeRequest<{ ticket: Ticket }>({
      url: `/tickets/${id}/assign`,
      method: 'PATCH',
    }),

  deleteTicket: (id: string) =>
    makeRequest({
      url: `/tickets/${id}`,
      method: 'DELETE',
    }),

  addComment: (id: string, content: string) =>
    makeRequest<{ comment: TicketComment }>({
      url: `/tickets/${id}/comments`,
      method: 'POST',
      data: { content },
    }),
};
