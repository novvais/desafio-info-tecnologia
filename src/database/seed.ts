import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersRepository } from '../modules/users/repositories/users.repository';
import { BrandsRepository } from '../modules/brands/repositories/brands.repository';
import { ModelsRepository } from '../modules/models/repositories/models.repository';
import { VehiclesRepository } from '../modules/vehicles/repositories/vehicles.repository';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const usersRepository = app.get(UsersRepository);
  const brandsRepository = app.get(BrandsRepository);
  const modelsRepository = app.get(ModelsRepository);
  const vehiclesRepository = app.get(VehiclesRepository);

  let rootUser = await usersRepository.findByNickname('aivacol');

  if (!rootUser) {
    const hashedPassword = await bcrypt.hash('aivacol', 10);
    rootUser = await usersRepository.create({
      nickname: 'aivacol',
      password: hashedPassword,
      name: 'Aivacol Seed',
      email: 'seed@aivacol.com',
    });
  }

  let defaultBrand = await brandsRepository.findByName('Toyota');

  if (!defaultBrand) {
    defaultBrand = await brandsRepository.create({
      name: 'Toyota',
      created_by: rootUser.id,
    });
  }

  const models = await modelsRepository.findMany();
  let defaultModel = models.find((m) => m.name === 'Corolla');

  if (!defaultModel) {
    defaultModel = await modelsRepository.create({
      name: 'Corolla',
      brand: defaultBrand,
      created_by: rootUser.id,
    });
  }

  const seedPath = path.resolve(process.cwd(), 'seed_vehicles.json');
  const seedExists = fs.existsSync(seedPath);

  if (seedExists) {
    const fileContent = fs.readFileSync(seedPath, 'utf-8');
    const vehicles = JSON.parse(fileContent);

    const insertionPromises = vehicles.map(async (vehicleData: any) => {
      const existingVehicle = await vehiclesRepository.findByPlate(
        vehicleData.license_plate,
      );

      if (!existingVehicle) {
        return vehiclesRepository.create({
          ...vehicleData,
          model: defaultModel,
          created_by: rootUser.id,
        });
      }

      return Promise.resolve(null);
    });

    await Promise.all(insertionPromises);
  }

  await app.close();
}

bootstrap();