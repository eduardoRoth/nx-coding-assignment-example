import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all stored users', async () => {
    const users = await service.users();
    expect(users).toHaveLength(5);
    expect(users[0]).toEqual({ id: 1, name: 'Alice' });
  });

  it('finds a user by id and returns null when missing', async () => {
    expect(await service.user(2)).toEqual({ id: 2, name: 'Bob' });
    expect(await service.user(999)).toBeNull();
  });
});
