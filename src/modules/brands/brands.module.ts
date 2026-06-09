import { Module } from '@nestjs/common';
import { BrandsController } from './brands.controller';
import { BrandsService } from './brands.service';
import { BrandsRepository } from './repositories/brands.repository';
import { TypeOrmBrandsRepository } from './repositories/typeorm-brands.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandEntity } from './entities/brand.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BrandEntity])],
  controllers: [BrandsController],
  providers: [
    BrandsService,
    {
      provide: BrandsRepository,
      useClass: TypeOrmBrandsRepository,
    },
  ],
  exports: [BrandsRepository]
})
export class BrandsModule {}
