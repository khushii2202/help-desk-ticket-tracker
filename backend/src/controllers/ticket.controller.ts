import { Request, Response } from 'express';
import {
  ListTicketsQuery,
  ticketService,
} from '../services/ticket.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const createTicket = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    const ticket = await ticketService.createTicket(req.user, req.body);

    sendSuccess(res, {
      statusCode: 201,
      message: 'Ticket created successfully',
      data: { ticket },
    });
  }
);

export const listTickets = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw AppError.unauthorized('Authentication required');
  }

  const query = res.locals.validatedQuery as ListTicketsQuery;
  const { tickets, meta } = await ticketService.listTickets(req.user, query);

  sendSuccess(res, {
    message: 'Tickets fetched successfully',
    data: { tickets },
    meta,
  });
});

export const getTicketById = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    const { ticket, comments } = await ticketService.getTicketById(
      req.user,
      String(req.params.id)
    );

    sendSuccess(res, {
      message: 'Ticket fetched successfully',
      data: { ticket, comments },
    });
  }
);

export const updateTicketStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const ticket = await ticketService.updateTicketStatus(
      String(req.params.id),
      req.body.status
    );

    sendSuccess(res, {
      message: 'Ticket status updated successfully',
      data: { ticket },
    });
  }
);

export const assignTicketToSelf = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    const ticket = await ticketService.assignTicketToSelf(
      req.user,
      String(req.params.id)
    );

    sendSuccess(res, {
      message: 'Ticket assigned to you successfully',
      data: { ticket },
    });
  }
);

export const deleteTicket = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    await ticketService.deleteTicket(req.user, String(req.params.id));

    sendSuccess(res, {
      message: 'Ticket deleted successfully',
    });
  }
);

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw AppError.unauthorized('Authentication required');
  }

  const comment = await ticketService.addComment(
    req.user,
    String(req.params.id),
    req.body.content
  );

  sendSuccess(res, {
    statusCode: 201,
    message: 'Comment added successfully',
    data: { comment },
  });
});
