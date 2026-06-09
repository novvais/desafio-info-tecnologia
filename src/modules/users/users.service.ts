import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersRepository } from './repositories/users.repository';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UsersRepository) {}

  async createUser(createUser: CreateUserDto, createdBy?: number) {
    if (!createdBy) {
      throw new UnauthorizedException('Authenticated user not found');
    }

    const [existingEmail, existingUser] = await Promise.all([
      this.userRepository.findByEmail(createUser.email),
      this.userRepository.findByNickname(createUser.nickname),
    ]);

    if (existingEmail) {
      throw new ConflictException('Document already registered');
    }

    if (existingUser) {
      throw new ConflictException('Username already registered');
    }

    return this.userRepository.create({
      ...createUser,
      created_by: createdBy,
    });
  }

  async updateUser(id: number, updateUser: UpdateUserDto) {
    await this.findUserById(id);

    const [existingDoc, existingUser] = await Promise.all([
      updateUser.email
        ? this.userRepository.findByEmailExcludeId(updateUser.email, id)
        : Promise.resolve(null),
      updateUser.nickname
        ? this.userRepository.findByNicknameExcludeId(updateUser.nickname, id)
        : Promise.resolve(null),
    ]);

    if (existingDoc) {
      throw new ConflictException('Document belongs to another client');
    }

    if (existingUser) {
      throw new ConflictException('Username belongs to another client');
    }

    return this.userRepository.update(id, updateUser);
  }

  async findUserById(id: number) {
    const client = await this.userRepository.findById(id);

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return client;
  }

  async softDeleteUser(id: number) {
    await this.findUserById(id);

    await this.userRepository.softDelete(id);

    return 'Client temporarily deleted';
  }

  async removeUser(id: number) {
    await this.findUserById(id);

    await this.userRepository.remove(id);

    return 'Client deleted successfully';
  }
}
