import { Types } from 'mongoose';
import { Comment, IComment } from '../models';

export interface CreateCommentData {
  ticket: Types.ObjectId;
  author: Types.ObjectId;
  content: string;
}

const AUTHOR_PUBLIC_FIELDS = 'name email role';

export class CommentRepository {
  async create(data: CreateCommentData): Promise<IComment> {
    const comment = await Comment.create(data);
    return comment.populate('author', AUTHOR_PUBLIC_FIELDS);
  }

  async findByTicketId(ticketId: string): Promise<IComment[]> {
    return Comment.find({ ticket: ticketId })
      .populate('author', AUTHOR_PUBLIC_FIELDS)
      .sort({ createdAt: 1 })
      .exec();
  }

  async deleteByTicketId(ticketId: string): Promise<void> {
    await Comment.deleteMany({ ticket: ticketId }).exec();
  }
}

export const commentRepository = new CommentRepository();
