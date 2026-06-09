import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { BrandsRepository } from './brands.repository';
import { BrandEntity } from '../entities/brand.entity';

@Injectable()
export class TypeOrmBrandsRepository implements BrandsRepository {
  constructor(
    @InjectRepository(BrandEntity)
    private readonly repository: Repository<BrandEntity>,
  ) {}

  async create(data: Partial<BrandEntity>): Promise<BrandEntity> {
    const brand = this.repository.create(data);

    return this.repository.save(brand);
  }

  async update(id: number, data: Partial<BrandEntity>): Promise<BrandEntity> {
    await this.repository.update(id, data);

    const updatedBrand = await this.findById(id);

    if (!updatedBrand) throw new Error('Brand not found');

    return updatedBrand;
  }

  async findMany(): Promise<BrandEntity[]> {
    return this.repository.find();
  }

  async findById(id: number): Promise<BrandEntity | null> {
    const brand = this.repository.findOneBy({ id });

    return brand;
  }

  async findByName(name: string, id?: number): Promise<BrandEntity | null> {
    if (id) {
      const brand = this.repository.findOne({ where: { name, id: Not(id) } });

      return brand;
    }

    const brand = this.repository.findOneBy({ name });

    return brand;
  }

  async softdelete(id: number): Promise<void> {
    await this.repository.update(id, { deleted_at: new Date() });
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
