import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { IComment, ITicket } from '../models';
import { UserRole } from '../types/enums';
import { verifyAccessToken } from '../utils/jwt';
import { env } from './env';

let io: Server | null = null;

export const initSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      return next(new Error('Authentication token is missing'));
    }

    try {
      const payload = verifyAccessToken(token);
      socket.data.userId = payload.userId;
      socket.data.role = payload.role;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const { userId, role } = socket.data as {
      userId: string;
      role: UserRole;
    };

    if (userId) {
      socket.join(`user:${userId}`);
    }

    if (role === UserRole.AGENT || role === UserRole.ADMIN) {
      socket.join('tickets:staff');
    }

    socket.on('ticket:join', (ticketId: string) => {
      if (ticketId) {
        socket.join(`ticket:${ticketId}`);
      }
    });

    socket.on('ticket:leave', (ticketId: string) => {
      if (ticketId) {
        socket.leave(`ticket:${ticketId}`);
      }
    });
  });

  return io;
};

export const emitTicketStatusUpdated = (ticket: ITicket): void => {
  if (!io) return;

  const ticketId = ticket._id.toString();
  const ownerId =
    ticket.createdBy &&
    typeof ticket.createdBy === 'object' &&
    '_id' in ticket.createdBy
      ? String((ticket.createdBy as { _id: unknown })._id)
      : String(ticket.createdBy);

  io.to(`ticket:${ticketId}`)
    .to('tickets:staff')
    .to(`user:${ownerId}`)
    .emit('ticket:statusUpdated', { ticket });
};

export const emitCommentAdded = (
  ticketId: string,
  comment: IComment
): void => {
  if (!io) return;

  io.to(`ticket:${ticketId}`).emit('ticket:commentAdded', {
    ticketId,
    comment,
  });
};
