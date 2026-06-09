import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, Matches, MaxLength, Min } from 'class-validator';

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
  @MaxLength(4)
  @Matches(/^\d{4}$/, { message: 'year must be a 4-digit number' })
  year: string;

  @IsInt()
  @IsPositive()
  model_id: number;
}