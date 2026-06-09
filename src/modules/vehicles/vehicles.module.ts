import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { VehicleEntity } from './entities/vehicle.entity';
import { VehiclesRepository } from './repositories/vehicles.repository';
import { TypeOrmVehiclesRepository } from './repositories/typeorm-vehicles.repository';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleEntity])],
  controllers: [VehiclesController],
  providers: [
    VehiclesService,
    {
      provide: VehiclesRepository,
      useClass: TypeOrmVehiclesRepository,
    },
  ],
  exports: [VehiclesRepository],
})
export class VehiclesModule {}
