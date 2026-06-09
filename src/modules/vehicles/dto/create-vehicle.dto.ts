import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  license_plate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(17)
  chassis: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(11)
  renavam: string;

  @IsString()
  @IsNotEmpty()
  @Min(0)
  @MaxLength(4)
  year: string;

  @IsInt()
  @IsNotEmpty()
  model_id: number;

  @IsOptional()
  created_by?: number;
}