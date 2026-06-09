import { validate } from 'class-validator';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

describe('CreateVehicleDto', () => {
  it('should validate with correct payload', async () => {
    const dto = new CreateVehicleDto();
    dto.license_plate = 'ABC1234';
    dto.chassis = '12345678901234567';
    dto.renavam = '12345678901';
    dto.year = '2026';
    dto.model_id = 1;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when fields are missing', async () => {
    const dto = new CreateVehicleDto();
    
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail validation when license_plate exceeds max length', async () => {
    const dto = new CreateVehicleDto();
    dto.license_plate = 'ABC123456';
    dto.chassis = '12345678901234567';
    dto.renavam = '12345678901';
    dto.year = '2026';
    dto.model_id = 1;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});