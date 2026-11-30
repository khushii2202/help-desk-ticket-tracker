import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import { Comment, RefreshToken, Ticket, User } from '../src/models';
import { TicketPriority, TicketStatus, UserRole } from '../src/types/enums';
import { signAccessToken } from '../src/utils/jwt';

let mongoServer: MongoMemoryServer;

describe('Ticket RBAC & Access Control API', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Ticket.deleteMany({}),
      Comment.deleteMany({}),
      RefreshToken.deleteMany({}),
    ]);
  });

  it('prevents an employee from viewing another employee’s ticket (403 Forbidden)', async () => {
    const employeeA = await User.create({
      name: 'Employee A',
      email: 'employeea@helpdesk.com',
      password: 'Password123!',
      role: UserRole.EMPLOYEE,
    });

    const employeeB = await User.create({
      name: 'Employee B',
      email: 'employeeb@helpdesk.com',
      password: 'Password123!',
      role: UserRole.EMPLOYEE,
    });

    const tokenA = signAccessToken(employeeA._id.toString(), employeeA.role);
    const tokenB = signAccessToken(employeeB._id.toString(), employeeB.role);

    // Employee A creates a ticket
    const createRes = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Cannot access internal HR portal',
        description: 'Getting 403 error after password reset.',
        priority: TicketPriority.HIGH,
      });

    expect(createRes.status).toBe(201);
    const ticketId = createRes.body.data.ticket._id;

    // Employee A can view their own ticket
    const ownerViewRes = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(ownerViewRes.status).toBe(200);
    expect(ownerViewRes.body.data.ticket._id).toBe(ticketId);

    // Employee B CANNOT open Employee A's ticket
    const otherViewRes = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(otherViewRes.status).toBe(403);
    expect(otherViewRes.body.success).toBe(false);

    // Employee B does NOT see Employee A's ticket in their list
    const otherListRes = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${tokenB}`);

    expect(otherListRes.status).toBe(200);
    expect(otherListRes.body.data.tickets).toHaveLength(0);
    expect(otherListRes.body.meta.total).toBe(0);
  });

  it('allows an agent to view and update any ticket, while blocking employees from status updates', async () => {
    const employee = await User.create({
      name: 'Employee One',
      email: 'emp1@helpdesk.com',
      password: 'Password123!',
      role: UserRole.EMPLOYEE,
    });

    const agent = await User.create({
      name: 'Support Agent',
      email: 'agent@helpdesk.com',
      password: 'Password123!',
      role: UserRole.AGENT,
    });

    const employeeToken = signAccessToken(employee._id.toString(), employee.role);
    const agentToken = signAccessToken(agent._id.toString(), agent.role);

    const ticket = await Ticket.create({
      title: 'Laptop charger not working',
      description: 'USB-C charger stopped charging.',
      priority: TicketPriority.MEDIUM,
      createdBy: employee._id,
    });

    // Employee cannot change status
    const empStatusRes = await request(app)
      .patch(`/api/tickets/${ticket._id}/status`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: TicketStatus.IN_PROGRESS });

    expect(empStatusRes.status).toBe(403);

    // Agent can view and update status
    const agentViewRes = await request(app)
      .get(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${agentToken}`);

    expect(agentViewRes.status).toBe(200);

    const agentStatusRes = await request(app)
      .patch(`/api/tickets/${ticket._id}/status`)
      .set('Authorization', `Bearer ${agentToken}`)
      .send({ status: TicketStatus.IN_PROGRESS });

    expect(agentStatusRes.status).toBe(200);
    expect(agentStatusRes.body.data.ticket.status).toBe(
      TicketStatus.IN_PROGRESS
    );
  });
});
