import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersRepository } from '../users/repositories/users.repository';
import { UserEntity } from '../users/entities/user.entity';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: jest.Mocked<UsersRepository>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUserEntity: UserEntity = {
    id: 1,
    nickname: 'aivacol',
    password: 'hashed_password',
    name: 'Aivacol Seed',
    email: 'seed@aivacol.com',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: new Date(),
    created_by: 1,
    brands: [],
    models: [],
    vehicles: [],
  };

  beforeEach(async () => {
    const mockUsersRepo = {
      findByNickname: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      findByEmailExcludeId: jest.fn(),
      findByNicknameExcludeId: jest.fn(),
      softDelete: jest.fn(),
      remove: jest.fn(),
    };

    const mockJwt = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: mockUsersRepo },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersRepository = module.get(UsersRepository);
    jwtService = module.get(JwtService);
  });

  describe('login', () => {
    it('should return access token on valid credentials', async () => {
      const loginDto = { nickname: 'aivacol', password: 'password123' };
      usersRepository.findByNickname.mockResolvedValue(mockUserEntity);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      jwtService.sign.mockReturnValue('signed_token');

      const result = await service.login(loginDto);

      expect(result).toEqual({ access_token: 'signed_token' });
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_password');
    });

    it('should throw UnauthorizedException on invalid nickname', async () => {
      const loginDto = { nickname: 'wrong', password: 'password123' };
      usersRepository.findByNickname.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const loginDto = { nickname: 'aivacol', password: 'wrongpassword' };
      usersRepository.findByNickname.mockResolvedValue(mockUserEntity);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});