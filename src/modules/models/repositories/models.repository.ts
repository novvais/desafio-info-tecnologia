import { ModelEntity } from '../entities/model.entity';

export abstract class ModelsRepository {
  abstract create(data: Partial<ModelEntity>): Promise<ModelEntity>;
  abstract update(id: number, data: Partial<ModelEntity>): Promise<ModelEntity>;
  abstract findMany(): Promise<ModelEntity[]>;
  abstract findById(id: number): Promise<ModelEntity | null>;
  abstract softDelete(id: number): Promise<void>;
  abstract remove(id: number): Promise<void>;
}