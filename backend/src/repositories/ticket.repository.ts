import { Types } from 'mongoose';
import { ITicket, Ticket } from '../models';
import { TicketPriority, TicketStatus } from '../types/enums';

export interface CreateTicketData {
  title: string;
  description: string;
  priority: TicketPriority;
  createdBy: Types.ObjectId;
}

export interface FindTicketsOptions {
  createdBy?: Types.ObjectId;
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  page: number;
  limit: number;
}

export interface PaginatedTicketsResult {
  tickets: ITicket[];
  total: number;
}

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const USER_PUBLIC_FIELDS = 'name email role';

export class TicketRepository {
  async create(data: CreateTicketData): Promise<ITicket> {
    const ticket = await Ticket.create(data);
    return ticket.populate([
      { path: 'createdBy', select: USER_PUBLIC_FIELDS },
      { path: 'assignedTo', select: USER_PUBLIC_FIELDS },
    ]);
  }

  async findById(id: string, populate = true): Promise<ITicket | null> {
    const query = Ticket.findById(id);
    if (populate) {
      query
        .populate('createdBy', USER_PUBLIC_FIELDS)
        .populate('assignedTo', USER_PUBLIC_FIELDS);
    }
    return query.exec();
  }

  async findMany(
    options: FindTicketsOptions
  ): Promise<PaginatedTicketsResult> {
    const filter: Record<string, unknown> = {};

    if (options.createdBy) {
      filter.createdBy = options.createdBy;
    }

    if (options.status) {
      filter.status = options.status;
    }

    if (options.priority) {
      filter.priority = options.priority;
    }

    if (options.search) {
      filter.title = { $regex: escapeRegex(options.search), $options: 'i' };
    }

    const skip = (options.page - 1) * options.limit;

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate('createdBy', USER_PUBLIC_FIELDS)
        .populate('assignedTo', USER_PUBLIC_FIELDS)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .exec(),
      Ticket.countDocuments(filter).exec(),
    ]);

    return { tickets, total };
  }

  async updateStatus(
    id: string,
    status: TicketStatus
  ): Promise<ITicket | null> {
    return Ticket.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('assignedTo', USER_PUBLIC_FIELDS)
      .exec();
  }

  async assignToUser(
    id: string,
    userId: Types.ObjectId
  ): Promise<ITicket | null> {
    return Ticket.findByIdAndUpdate(
      id,
      { assignedTo: userId },
      { new: true, runValidators: true }
    )
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('assignedTo', USER_PUBLIC_FIELDS)
      .exec();
  }

  async deleteById(id: string): Promise<ITicket | null> {
    return Ticket.findByIdAndDelete(id).exec();
  }
}

export const ticketRepository = new TicketRepository();
