import { Types } from 'mongoose';
import {
  emitCommentAdded,
  emitTicketStatusUpdated,
} from '../config/socket';
import { IComment, ITicket, IUser } from '../models';
import { commentRepository, ticketRepository } from '../repositories';
import { TicketPriority, TicketStatus, UserRole } from '../types/enums';
import { AppError } from '../utils/AppError';
import { PaginationMeta } from '../utils/apiResponse';

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface ListTicketsQuery {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  page: number;
  limit: number;
}

export interface ListTicketsResult {
  tickets: ITicket[];
  meta: PaginationMeta;
}

export interface TicketDetailsResult {
  ticket: ITicket;
  comments: IComment[];
}

const getOwnerId = (createdBy: ITicket['createdBy']): string => {
  if (createdBy && typeof createdBy === 'object' && '_id' in createdBy) {
    return (createdBy as { _id: Types.ObjectId })._id.toString();
  }
  return String(createdBy);
};

export class TicketService {
  async createTicket(
    user: IUser,
    input: CreateTicketInput
  ): Promise<ITicket> {
    return ticketRepository.create({
      title: input.title,
      description: input.description,
      priority: input.priority,
      createdBy: user._id,
    });
  }

  async listTickets(
    user: IUser,
    query: ListTicketsQuery
  ): Promise<ListTicketsResult> {
    const createdBy =
      user.role === UserRole.EMPLOYEE ? user._id : undefined;

    const { tickets, total } = await ticketRepository.findMany({
      createdBy,
      search: query.search,
      status: query.status,
      priority: query.priority,
      page: query.page,
      limit: query.limit,
    });

    const totalPages = Math.ceil(total / query.limit) || 1;

    return {
      tickets,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages,
      },
    };
  }

  async getTicketById(
    user: IUser,
    ticketId: string
  ): Promise<TicketDetailsResult> {
    const ticket = await ticketRepository.findById(ticketId, true);
    if (!ticket) {
      throw AppError.notFound('Ticket not found');
    }

    if (
      user.role === UserRole.EMPLOYEE &&
      getOwnerId(ticket.createdBy) !== user._id.toString()
    ) {
      throw AppError.forbidden('You do not have permission to view this ticket');
    }

    const comments = await commentRepository.findByTicketId(ticketId);

    return { ticket, comments };
  }

  async updateTicketStatus(
    ticketId: string,
    status: TicketStatus
  ): Promise<ITicket> {
    const ticket = await ticketRepository.updateStatus(ticketId, status);
    if (!ticket) {
      throw AppError.notFound('Ticket not found');
    }
    emitTicketStatusUpdated(ticket);
    return ticket;
  }

  async assignTicketToSelf(user: IUser, ticketId: string): Promise<ITicket> {
    const ticket = await ticketRepository.assignToUser(ticketId, user._id);
    if (!ticket) {
      throw AppError.notFound('Ticket not found');
    }
    return ticket;
  }

  async deleteTicket(user: IUser, ticketId: string): Promise<void> {
    const ticket = await ticketRepository.findById(ticketId, false);
    if (!ticket) {
      throw AppError.notFound('Ticket not found');
    }

    if (getOwnerId(ticket.createdBy) !== user._id.toString()) {
      throw AppError.forbidden('Only the ticket owner can delete this ticket');
    }

    if (ticket.status !== TicketStatus.OPEN) {
      throw AppError.badRequest(
        'Ticket can only be deleted while its status is open'
      );
    }

    await commentRepository.deleteByTicketId(ticketId);
    await ticketRepository.deleteById(ticketId);
  }

  async addComment(
    user: IUser,
    ticketId: string,
    content: string
  ): Promise<IComment> {
    const ticket = await ticketRepository.findById(ticketId, false);
    if (!ticket) {
      throw AppError.notFound('Ticket not found');
    }

    if (
      user.role === UserRole.EMPLOYEE &&
      getOwnerId(ticket.createdBy) !== user._id.toString()
    ) {
      throw AppError.forbidden(
        'You do not have permission to comment on this ticket'
      );
    }

    const comment = await commentRepository.create({
      ticket: ticket._id,
      author: user._id,
      content,
    });
    emitCommentAdded(ticketId, comment);
    return comment;
  }
}

export const ticketService = new TicketService();
