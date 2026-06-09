import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { VehiclesModule } from '../src/modules/vehicles/vehicles.module';
import { VehiclesService } from '../src/modules/vehicles/vehicles.service';
import { JwtAuthGuard } from '../src/modules/auth/guards/jwt-auth.guard';

describe('VehiclesController (e2e)', () => {
  let app: INestApplication;
  let vehiclesService: jest.Mocked<VehiclesService>;

  beforeEach(async () => {
    const mockVehiclesService = {
      findAllVehicles: jest.fn(),
      createVehicle: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [VehiclesModule],
    })
      .overrideProvider(VehiclesService)
      .useValue(mockVehiclesService)
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    
    vehiclesService = moduleFixture.get(VehiclesService);
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/vehicles (GET)', () => {
    vehiclesService.findAllVehicles.mockResolvedValue([]);

    return request(app.getHttpServer())
      .get('/vehicles')
      .expect(200)
      .expect([]);
  });

  it('/vehicles (POST) should fail without payload', () => {
    return request(app.getHttpServer())
      .post('/vehicles')
      .send({})
      .expect(400);
  });
});