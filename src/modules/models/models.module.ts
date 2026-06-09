import { Module } from '@nestjs/common';
import { ModelsController } from './models.controller';
import { ModelsService } from './models.service';
import { ModelsRepository } from './repositories/models.repository';
import { TypeOrmModelsRepository } from './repositories/typeorm-models.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModelEntity } from './entities/model.entity';
import { BrandsModule } from '../brands/brands.module';

@Module({
  imports: [TypeOrmModule.forFeature([ModelEntity]), BrandsModule],
  controllers: [ModelsController],
  providers: [
    ModelsService,
    {
      provide: ModelsRepository,
      useClass: TypeOrmModelsRepository,
    },
  ],
})
export class ModelsModule {}
