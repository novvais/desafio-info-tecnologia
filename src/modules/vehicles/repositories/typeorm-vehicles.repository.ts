import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { VehiclesRepository } from './vehicles.repository';
import { VehicleEntity } from '../entities/vehicle.entity';

@Injectable()
export class TypeOrmVehiclesRepository implements VehiclesRepository {
  constructor(
    @InjectRepository(VehicleEntity)
    private readonly repository: Repository<VehicleEntity>,
  ) {}

  async create(data: Partial<VehicleEntity>): Promise<VehicleEntity> {
    const vehicle = this.repository.create(data);
    return this.repository.save(vehicle);
  }

  async update(
    id: number,
    data: Partial<VehicleEntity>,
  ): Promise<VehicleEntity> {
    await this.repository.update(id, data);

    const updated = await this.findById(id);

    if (!updated) throw new Error('Vehicle not found');

    return updated;
  }

  async findMany(): Promise<VehicleEntity[]> {
    return this.repository.find({ relations: { model: { brand: true } } });
  }

  async findById(id: number): Promise<VehicleEntity | null> {
    return this.repository.findOne({
      where: { id },
      relations: { model: { brand: true } },
    });
  }

  async findByPlate(license_plate: string): Promise<VehicleEntity | null> {
    return this.repository.findOne({
      where: { license_plate },
      relations: { model: true },
    });
  }

  async findByRenavam(renavam: string): Promise<VehicleEntity | null> {
    const vehicle = await this.repository.findOneBy({ renavam });

    return vehicle;
  }

  async findByChassis(chassis: string): Promise<VehicleEntity | null> {
    const vehicle = await this.repository.findOneBy({ chassis });

    return vehicle;
  }

  async findByPlateExcludeId(
    plate: string,
    id: number,
  ): Promise<VehicleEntity | null> {
    const existsVehicle = await this.repository.findOne({
      where: { license_plate: plate, id: Not(id) },
    });

    return existsVehicle;
  }

  async findByRenavamExcludeId(
    renavam: string,
    id: number,
  ): Promise<VehicleEntity | null> {
    const existsVehicle = await this.repository.findOne({
      where: { renavam, id: Not(id) },
    });

    return existsVehicle;
  }

  async findByChassisExcludeId(
    chassis: string,
    id: number,
  ): Promise<VehicleEntity | null> {
    const existsVehicle = await this.repository.findOne({
      where: { chassis, id: Not(id) },
    });

    return existsVehicle;
  }

  async softDelete(id: number): Promise<void> {
    await this.repository.update(id, { deleted_at: new Date() });
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
