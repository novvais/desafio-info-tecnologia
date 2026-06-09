import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BrandsRepository } from '../brands/repositories/brands.repository';
import { BrandEntity } from './entities/brand.entity';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandsService {
  constructor(private readonly brandRepository: BrandsRepository) {}

  async createBrand(createBrand: CreateBrandDto): Promise<BrandEntity> {
    await this.findBrandByName(createBrand.name);

    const newBrand = await this.brandRepository.create(createBrand);

    return newBrand;
  }

  async updateBrand(
    id: number,
    updateBrand: UpdateBrandDto,
  ): Promise<BrandEntity> {
    const validateBrand = await this.brandRepository.findById(id);

    if (!validateBrand) throw new NotFoundException('Brand not found');

    if (updateBrand.name) {
      await this.findBrandByName(updateBrand.name, id);

      await this.brandRepository.update(id, updateBrand);

      return validateBrand;
    }

    await this.brandRepository.update(id, updateBrand);

    return validateBrand;
  }

  async findAllBrands(): Promise<BrandEntity[]> {
    const brands = this.brandRepository.findMany();

    return brands;
  }

  async findBrandById(id: number) {
    const brand = await this.brandRepository.findById(id);

    if (!brand) throw new NotFoundException('Brand not found!');

    return brand;
  }

  async findBrandByName(name: string, id?: number) {
    if (id) {
      const brand = await this.brandRepository.findByName(name, id);

      if (brand)
        throw new ConflictException('Brand already exists in database.');
    }

    const brand = await this.brandRepository.findByName(name);

    if (brand) throw new ConflictException('Brand already exists in database');
  }

  async softDeleteBrand(id: number): Promise<String> {
    await this.findBrandById(id);

    await this.brandRepository.softdelete(id);

    return 'Brand temporarily deleted';
  }

  async removeBrand(id: number): Promise<String> {
    await this.findBrandById(id);

    await this.brandRepository.remove(id);

    return 'Brand deleted successfully';
  }
}
