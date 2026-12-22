import { Test, TestingModule } from '@nestjs/testing';
import { TicketsService } from './tickets.service';
import { UsersService } from '../users/users.service';

describe('TicketsService', () => {
  let service: TicketsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TicketsService, UsersService],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns the initial list of tickets', async () => {
    const tickets = await service.tickets();
    expect(tickets).toHaveLength(2);
    expect(tickets[0]).toEqual({
      id: 1,
      description: 'Install a monitor arm',
      assigneeId: 1,
      completed: false,
    });
  });

  it('finds an existing ticket by id and returns null when missing', async () => {
    const found = await service.ticket(1);
    expect(found?.id).toBe(1);

    const missing = await service.ticket(999);
    expect(missing).toBeNull();
  });

  it('creates a new ticket with an incrementing id and default fields', async () => {
    const created = await service.newTicket({ description: 'Fix build cache' });

    expect(created).toEqual({
      id: 3,
      description: 'Fix build cache',
      assigneeId: null,
      completed: false,
    });
    expect(await service.tickets()).toHaveLength(3);
  });

  it('assigns an existing user to an existing ticket and rejects invalid ids', async () => {
    expect(await service.assign(1, 2)).toBe(true);
    expect((await service.ticket(1))?.assigneeId).toBe(2);

    expect(await service.assign(999, 2)).toBe(false);
    expect(await service.assign(1, 999)).toBe(false);
  });

  it('unassigns an existing ticket and returns false for unknown ticket', async () => {
    expect(await service.unassign(1)).toBe(true);
    expect((await service.ticket(1))?.assigneeId).toBeNull();

    expect(await service.unassign(999)).toBe(false);
  });

  it('marks a ticket complete and incomplete, returning false when missing', async () => {
    expect(await service.complete(1, true)).toBe(true);
    expect((await service.ticket(1))?.completed).toBe(true);

    expect(await service.complete(1, false)).toBe(true);
    expect((await service.ticket(1))?.completed).toBe(false);

    expect(await service.complete(999, true)).toBe(false);
  });
});
