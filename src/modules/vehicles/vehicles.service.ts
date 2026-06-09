import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { VehicleEntity } from './entities/vehicle.entity';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehiclesRepository } from './repositories/vehicles.repository';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class VehiclesService {
  constructor(
    private readonly vehicleRepository: VehiclesRepository,
    private readonly redisService: RedisService,
  ) {}

  async createVehicle(
    createVehicle: CreateVehicleDto,
    createdBy?: number,
  ): Promise<VehicleEntity> {
    if (!createdBy)
      throw new UnauthorizedException('Authenticated user not found');

    const [existingPlate, existingRenavam, existingChassis] = await Promise.all(
      [
        this.vehicleRepository.findByPlate(createVehicle.license_plate),
        this.vehicleRepository.findByRenavam(createVehicle.renavam),
        this.vehicleRepository.findByChassIs(createVehicle.chassis),
      ],
    );

    if (existingPlate)
      throw new ConflictException('License Plate already registered');

    if (existingRenavam)
      throw new ConflictException('Renavam already registered');

    if (existingChassis)
      throw new ConflictException('Chassis already registered');

    const newVehicle = await this.vehicleRepository.create({
      ...createVehicle,
      created_by: createdBy,
    });

    await this.redisService.invalidatePrefix('vehicles:*');

    return newVehicle;
  }

  async updateVehicle(
    id: number,
    updateVehicle: UpdateVehicleDto,
  ): Promise<VehicleEntity> {
    await this.findVehicleById(id);

    const [existingPlate, existingRenavam, existingChassis] = await Promise.all(
      [
        updateVehicle.license_plate
          ? this.vehicleRepository.findByPlateExcludeId(
              updateVehicle.license_plate,
              id,
            )
          : Promise.resolve(null),
        updateVehicle.renavam
          ? this.vehicleRepository.findByRenavamExcludeId(
              updateVehicle.renavam,
              id,
            )
          : Promise.resolve(null),
        updateVehicle.chassis
          ? this.vehicleRepository.findByChassIsExcludeId(
              updateVehicle.chassis,
              id,
            )
          : Promise.resolve(null),
      ],
    );

    if (existingPlate)
      throw new ConflictException(
        'License Plate already registered to another vehicle',
      );

    if (existingRenavam)
      throw new ConflictException(
        'Renavam already registered to another vehicle',
      );

    if (existingChassis)
      throw new ConflictException(
        'Chassis already registered to another vehicle',
      );

    const updatedVehicle = await this.vehicleRepository.update(
      id,
      updateVehicle,
    );

    await this.redisService.invalidatePrefix('vehicles:*');

    return updatedVehicle;
  }

  async findAllVehicles(): Promise<VehicleEntity[]> {
    const cached = await this.redisService.get<VehicleEntity[]>('vehicles:all');

    if (cached) return cached;

    const vehicles = await this.vehicleRepository.findMany();

    await this.redisService.set('vehicles:all', vehicles);

    return vehicles;
  }

  async findVehicleById(id: number): Promise<VehicleEntity> {
    const cacheKey = `vehicles:id:${id}`;

    const cached = await this.redisService.get<VehicleEntity>(cacheKey);

    if (cached) return cached;

    const vehicle = await this.vehicleRepository.findById(id);

    if (!vehicle) throw new NotFoundException('Vehicle not found');

    await this.redisService.set(cacheKey, vehicle);

    return vehicle;
  }

  async findVehicleByPlate(licensePlate: string): Promise<VehicleEntity> {
    const cacheKey = `vehicles:plate:${licensePlate}`;

    const cached = await this.redisService.get<VehicleEntity>(cacheKey);

    if (cached) return cached;

    const vehicle = await this.vehicleRepository.findByPlate(licensePlate);

    if (!vehicle) throw new NotFoundException('Vehicle not found');

    await this.redisService.set(cacheKey, vehicle);

    return vehicle;
  }

  async findVehicleByRenavam(renavam: string): Promise<VehicleEntity> {
    const cacheKey = `vehicles:renavam:${renavam}`;

    const cached = await this.redisService.get<VehicleEntity>(cacheKey);

    if (cached) return cached;

    const vehicle = await this.vehicleRepository.findByRenavam(renavam);

    if (!vehicle) throw new NotFoundException('Vehicle not found');

    await this.redisService.set(cacheKey, vehicle);

    return vehicle;
  }

  async findVehicleByChasssis(chassis: string): Promise<VehicleEntity> {
    const cacheKey = `vehicles:chassis:${chassis}`;

    const cached = await this.redisService.get<VehicleEntity>(cacheKey);

    if (cached) return cached;

    const vehicle = await this.vehicleRepository.findByChassIs(chassis);

    if (!vehicle) throw new NotFoundException('Vehicle not found');

    await this.redisService.set(cacheKey, vehicle);

    return vehicle;
  }

  async softDeleteVehicle(id: number): Promise<string> {
    await this.findVehicleById(id);

    await this.vehicleRepository.softDelete(id);

    await this.redisService.invalidatePrefix('vehicles:*');

    return 'Vehicle temporarily deleted';
  }

  async removeVehicle(id: number): Promise<string> {
    await this.findVehicleById(id);

    await this.vehicleRepository.remove(id);

    await this.redisService.invalidatePrefix('vehicles:*');

    return 'Vehicle deleted successfully';
  }
}
