import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { UsersRepository } from './users.repository';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class TypeOrmUsersRepository implements UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const user = this.repository.create(data);

    return this.repository.save(user);
  }

  async update(id: number, data: Partial<UserEntity>): Promise<UserEntity> {
    await this.repository.update(id, data);

    const updated = await this.findById(id);

    if (!updated) throw new Error('User not found');

    return updated;
  }

  async findById(id: number): Promise<UserEntity | null> {
    return this.repository.findOneBy({ id });
  }

  async findByNickname(nickname: string): Promise<UserEntity | null> {
    return this.repository.findOneBy({ nickname });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.repository.findOneBy({ email });
  }

  async findByEmailExcludeId(
    email: string,
    id: number,
  ): Promise<UserEntity | null> {
    const existsUser = await this.repository.findOne({
      where: { email, id: Not(id) },
    });

    return existsUser;
  }

  async findByNicknameExcludeId(
    nickname: string,
    id: number,
  ): Promise<UserEntity | null> {
    const existsUser = await this.repository.findOne({
      where: { nickname, id: Not(id) },
    });

    return existsUser;
  }

  async softDelete(id: number): Promise<void> {
    await this.repository.update(id, { deleted_at: new Date() });
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
