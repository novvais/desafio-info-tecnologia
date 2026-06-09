import { UserEntity } from '../entities/user.entity';

export abstract class UsersRepository {
  abstract create(data: Partial<UserEntity>): Promise<UserEntity>;
  abstract update(id: number, data: Partial<UserEntity>): Promise<UserEntity>;
  abstract findById(id: number): Promise<UserEntity | null>;
  abstract findByNickname(nickname: string): Promise<UserEntity | null>;
  abstract findByEmail(email: string): Promise<UserEntity | null>;
  abstract findByNicknameExcludeId(
    nickname: string,
    id: number,
  ): Promise<UserEntity | null>;
  abstract findByEmailExcludeId(
    email: string,
    id: number,
  ): Promise<UserEntity | null>;
  abstract softDelete(id: number): Promise<void>;
  abstract remove(id: number): Promise<void>;
}
