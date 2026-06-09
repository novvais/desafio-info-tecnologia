import { BrandEntity } from '../entities/brand.entity';

export abstract class BrandsRepository {
  abstract create(data: Partial<BrandEntity>): Promise<BrandEntity>;
  abstract update(id: number, data: Partial<BrandEntity>): Promise<BrandEntity>;
  abstract findMany(): Promise<BrandEntity[]>;
  abstract findById(id: number): Promise<BrandEntity | null>;
  abstract findByName(name: string, id?: number): Promise<BrandEntity | null>;
  abstract softdelete(id: number): Promise<void>;
  abstract remove(id: number): Promise<void>;
}
