import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ModelEntity } from './entities/model.entity';
import { ModelsRepository } from './repositories/models.repository';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { BrandsRepository } from '../brands/repositories/brands.repository';

@Injectable()
export class ModelsService {
  constructor(
    private readonly modelRepository: ModelsRepository,
    private readonly brandRepository: BrandsRepository,
  ) {}

  async createModel(
    createModel: CreateModelDto,
    createdBy?: number,
  ): Promise<ModelEntity> {
    if (!createdBy) {
      throw new UnauthorizedException('Authenticated user not found');
    }

    await this.brandRepository.findById(createModel.brand_id);

    const newModel = await this.modelRepository.create({
      ...createModel,
      created_by: createdBy,
    });

    return newModel;
  }

  async updateModel(
    id: number,
    updateModel: UpdateModelDto,
  ): Promise<ModelEntity> {
    if (updateModel.brand_id) {
      await this.brandRepository.findById(updateModel.brand_id);

      const updatedModel = await this.modelRepository.update(id, updateModel);

      return updatedModel;
    }

    const updatedModel = await this.modelRepository.update(id, updateModel);

    return updatedModel;
  }

  async findAllModel(): Promise<ModelEntity[]> {
    const models = this.modelRepository.findMany();

    return models;
  }

  async findModelById(id: number): Promise<ModelEntity> {
    const model = await this.modelRepository.findById(id);

    if (!model) throw new NotFoundException('Model not found!');

    return model;
  }

  async softDeleteModel(id: number) {
    await this.findModelById(id);

    await this.modelRepository.softDelete(id);

    return 'Model temporarily deleted.';
  }

  async removeModel(id: number) {
    await this.findModelById(id);

    await this.modelRepository.remove(id);

    return 'Model deleted successfully.';
  }
}
