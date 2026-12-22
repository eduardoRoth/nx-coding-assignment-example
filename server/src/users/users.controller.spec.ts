import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { randomDelay } from '../utils/random-delay';

jest.mock('../utils/random-delay', () => ({
  randomDelay: jest.fn().mockResolvedValue(undefined),
}));

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
      controllers: [UsersController],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns all users with artificial delay', async () => {
    const users = await controller.getUsers();
    expect(randomDelay).toHaveBeenCalledTimes(1);
    expect(users).toHaveLength(5);
  });

  it('returns a user by id or throws NotFoundException', async () => {
    const user = await controller.getUser('1');
    expect(user).toEqual({ id: 1, name: 'Alice' });

    await expect(controller.getUser('999')).rejects.toThrow(NotFoundException);
  });
});
