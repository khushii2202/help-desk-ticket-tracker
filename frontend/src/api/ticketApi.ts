import {
  CreateTicketPayload,
  ListTicketsParams,
  ListTicketsResponseData,
  Ticket,
} from '../types/ticket.types';
import { makeRequest } from './makeRequest';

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
};
