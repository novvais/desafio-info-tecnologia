import { VehicleEntity } from '../entities/vehicle.entity';

export abstract class VehiclesRepository {
  abstract create(data: Partial<VehicleEntity>): Promise<VehicleEntity>;
  abstract update(
    id: number,
    data: Partial<VehicleEntity>,
  ): Promise<VehicleEntity>;
  abstract findMany(): Promise<VehicleEntity[]>;
  abstract findById(id: number): Promise<VehicleEntity | null>;
  abstract findByPlate(plate: string): Promise<VehicleEntity | null>;
  abstract findByRenavam(renavam: string): Promise<VehicleEntity | null>;
  abstract findByChassIs(chassis: string): Promise<VehicleEntity | null>;
  abstract findByPlateExcludeId(plate: string, id: number): Promise<VehicleEntity | null>
  abstract findByRenavamExcludeId(renavam: string, id: number): Promise<VehicleEntity | null>
  abstract findByChassIsExcludeId(chassis: string, id: number): Promise<VehicleEntity | null>
  abstract softDelete(id: number): Promise<void>;
  abstract remove(id: number): Promise<void>;
}
