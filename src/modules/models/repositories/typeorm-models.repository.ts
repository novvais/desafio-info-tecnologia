import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModelsRepository } from './models.repository';
import { ModelEntity } from '../entities/model.entity';

@Injectable()
export class TypeOrmModelsRepository implements ModelsRepository {
  constructor(
    @InjectRepository(ModelEntity)
    private readonly repository: Repository<ModelEntity>,
  ) {}

  async create(data: Partial<ModelEntity>): Promise<ModelEntity> {
    const model = this.repository.create(data);

    return this.repository.save(model);
  }

  async update(id: number, data: Partial<ModelEntity>): Promise<ModelEntity> {
    await this.repository.update(id, data);

    const updatedModel = await this.findById(id);

    if (!updatedModel) throw new Error('Model not found');

    return updatedModel;
  }

  async findMany(): Promise<ModelEntity[]> {
    return this.repository.find({ relations: { brand: true } });
  }

  async findById(id: number): Promise<ModelEntity | null> {
    const model = await this.repository.findOne({
      where: { id },
      relations: { brand: true },
    });

    if (!model) throw new NotFoundException('Model not found!');

    return model;
  }

  async softDelete(id: number): Promise<void> {
    await this.repository.update(id, { deleted_at: new Date() });
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
