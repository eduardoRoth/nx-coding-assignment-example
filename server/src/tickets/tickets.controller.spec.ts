import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { UsersService } from '../users/users.service';

jest.mock('../utils/random-delay', () => ({
  randomDelay: jest.fn().mockResolvedValue(undefined),
}));

describe('TicketsController', () => {
  let controller: TicketsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, TicketsService],
      controllers: [TicketsController],
    }).compile();

    controller = module.get<TicketsController>(TicketsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns all tickets', async () => {
    const tickets = await controller.getTickets();
    expect(tickets).toHaveLength(2);
  });

  it('returns a ticket by id or throws NotFoundException', async () => {
    const ticket = await controller.getTicket('1');
    expect(ticket.id).toBe(1);

    await expect(controller.getTicket('999')).rejects.toThrow(
      NotFoundException
    );
  });

  it('creates a ticket with trimmed description and rejects empty descriptions', async () => {
    const created = await controller.createTicket({
      description: '  Write unit tests  ',
    });
    expect(created).toEqual({
      id: 3,
      description: 'Write unit tests',
      assigneeId: null,
      completed: false,
    });

    await expect(
      controller.createTicket({ description: '   ' })
    ).rejects.toThrow(BadRequestException);

    await expect(controller.createTicket({})).rejects.toThrow(
      BadRequestException
    );
  });

  it('assigns and unassigns tickets and throws 422 on invalid ids', async () => {
    await controller.assignTicket('1', '2');
    expect((await controller.getTicket('1')).assigneeId).toBe(2);

    await controller.unassignTicket('1');
    expect((await controller.getTicket('1')).assigneeId).toBeNull();

    await expect(controller.assignTicket('999', '1')).rejects.toThrow(
      UnprocessableEntityException
    );
    await expect(controller.assignTicket('1', '999')).rejects.toThrow(
      UnprocessableEntityException
    );
    await expect(controller.unassignTicket('999')).rejects.toThrow(
      UnprocessableEntityException
    );
  });

  it('marks tickets complete and incomplete and throws 422 on unknown id', async () => {
    await controller.markAsComplete('1');
    expect((await controller.getTicket('1')).completed).toBe(true);

    await controller.markAsIncomplete('1');
    expect((await controller.getTicket('1')).completed).toBe(false);

    await expect(controller.markAsComplete('999')).rejects.toThrow(
      UnprocessableEntityException
    );
    await expect(controller.markAsIncomplete('999')).rejects.toThrow(
      UnprocessableEntityException
    );
  });
});
