import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { VehiclesRepository } from './repositories/vehicles.repository';
import { RedisService } from '../redis/redis.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleEntity } from './entities/vehicle.entity';

describe('VehiclesService', () => {
  let service: VehiclesService;
  let repository: jest.Mocked<VehiclesRepository>;
  let redisService: jest.Mocked<RedisService>;

  const mockUserEntity = {
    id: 1,
    nickname: 'aivacol',
    password: 'hashed_password',
    name: 'Aivacol Seed',
    email: 'seed@aivacol.com',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: new Date(),
    created_by: 1,
    brands: [],
    models: [],
    vehicles: [],
  };

  const mockBrandEntity = {
    id: 1,
    name: 'Toyota',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: new Date(),
    created_by: 1,
    user: mockUserEntity,
    models: [],
  };

  const mockModelEntity = {
    id: 1,
    name: 'Corolla',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: new Date(),
    brand_id: 1,
    created_by: 1,
    brand: mockBrandEntity,
    user: mockUserEntity,
    vehicles: [],
  };

  const mockVehicleEntity: VehicleEntity = {
    id: 1,
    license_plate: 'ABC1234',
    chassis: '12345678901234567',
    renavam: '12345678901',
    year: '2026',
    model_id: 1,
    created_by: 1,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: new Date(),
    model: mockModelEntity,
    user: mockUserEntity,
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      findById: jest.fn(),
      findByPlate: jest.fn(),
      findByRenavam: jest.fn(),
      findByChassIs: jest.fn(),
      findByPlateExcludeId: jest.fn(),
      findByRenavamExcludeId: jest.fn(),
      findByChassIsExcludeId: jest.fn(),
      softDelete: jest.fn(),
      remove: jest.fn(),
    };

    const mockRedis = {
      get: jest.fn(),
      set: jest.fn(),
      invalidatePrefix: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        {
          provide: VehiclesRepository,
          useValue: mockRepository,
        },
        {
          provide: RedisService,
          useValue: mockRedis,
        },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
    repository = module.get(VehiclesRepository);
    redisService = module.get(RedisService);
  });

  describe('createVehicle', () => {
    const createDto: CreateVehicleDto = {
      license_plate: 'ABC1234',
      chassis: '12345678901234567',
      renavam: '12345678901',
      year: '2026',
      model_id: 1,
    };
    const createdBy = 1;

    it('should create a vehicle and invalidate cache', async () => {
      repository.findByPlate.mockResolvedValue(null);
      repository.findByRenavam.mockResolvedValue(null);
      repository.findByChassIs.mockResolvedValue(null);
      repository.create.mockResolvedValue(mockVehicleEntity);

      const result = await service.createVehicle(createDto, createdBy);

      expect(result).toEqual(mockVehicleEntity);
      expect(repository.create).toHaveBeenCalledWith({
        ...createDto,
        created_by: createdBy,
      });
      expect(redisService.invalidatePrefix).toHaveBeenCalledWith('vehicles:*');
    });

    it('should throw ConflictException if license plate exists', async () => {
      repository.findByPlate.mockResolvedValue(mockVehicleEntity);
      repository.findByRenavam.mockResolvedValue(null);
      repository.findByChassIs.mockResolvedValue(null);

      await expect(service.createVehicle(createDto, createdBy)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException if renavam exists', async () => {
      repository.findByPlate.mockResolvedValue(null);
      repository.findByRenavam.mockResolvedValue(mockVehicleEntity);
      repository.findByChassIs.mockResolvedValue(null);

      await expect(service.createVehicle(createDto, createdBy)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException if chassis exists', async () => {
      repository.findByPlate.mockResolvedValue(null);
      repository.findByRenavam.mockResolvedValue(null);
      repository.findByChassIs.mockResolvedValue(mockVehicleEntity);

      await expect(service.createVehicle(createDto, createdBy)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAllVehicles', () => {
    it('should return cached vehicles', async () => {
      redisService.get.mockResolvedValue([mockVehicleEntity]);

      const result = await service.findAllVehicles();

      expect(result).toEqual([mockVehicleEntity]);
      expect(repository.findMany).not.toHaveBeenCalled();
    });

    it('should query repository and set cache if not cached', async () => {
      redisService.get.mockResolvedValue(null);
      repository.findMany.mockResolvedValue([mockVehicleEntity]);

      const result = await service.findAllVehicles();

      expect(result).toEqual([mockVehicleEntity]);
      expect(repository.findMany).toHaveBeenCalled();
      expect(redisService.set).toHaveBeenCalledWith('vehicles:all:1:20', [
        mockVehicleEntity,
      ]);
    });
  });

  describe('updateVehicle', () => {
    const updateDto: UpdateVehicleDto = {
      license_plate: 'XYZ9876',
    };

    it('should update vehicle and invalidate cache', async () => {
      repository.findById.mockResolvedValue(mockVehicleEntity);
      repository.findByPlateExcludeId.mockResolvedValue(null);

      const updatedEntity = { ...mockVehicleEntity, ...updateDto };
      repository.update.mockResolvedValue(updatedEntity);

      const result = await service.updateVehicle(1, updateDto);

      expect(result.license_plate).toBe('XYZ9876');
      expect(repository.update).toHaveBeenCalledWith(1, updateDto);
      expect(redisService.invalidatePrefix).toHaveBeenCalledWith('vehicles:*');
    });

    it('should throw NotFoundException if vehicle does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.updateVehicle(999, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('softDeleteVehicle', () => {
    it('should soft delete and invalidate cache', async () => {
      repository.findById.mockResolvedValue(mockVehicleEntity);

      const result = await service.softDeleteVehicle(1);

      expect(result).toBe('Vehicle temporarily deleted');
      expect(repository.softDelete).toHaveBeenCalledWith(1);
      expect(redisService.invalidatePrefix).toHaveBeenCalledWith('vehicles:*');
    });
  });
});
