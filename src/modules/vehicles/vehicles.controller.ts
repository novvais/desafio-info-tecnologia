import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  async createVehicle(
    @Body() createVehicle: CreateVehicleDto,
    @Req() req: any,
  ) {
    const createdBy = req.user?.sub ?? req.user?.id;

    return this.vehiclesService.createVehicle(createVehicle, createdBy);
  }

  @Get()
  async findAllVehicles() {
    return this.vehiclesService.findAllVehicles();
  }

  @Get(':id')
  async findVehicleById(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findVehicleById(id);
  }

  @Get('plate/:licensePlate')
  async findVehicleByPlate(@Param('licensePlate') licensePlate: string) {
    return this.vehiclesService.findVehicleByPlate(licensePlate);
  }

  @Get('renavam/:renavam')
  async findVehicleByRenavam(@Param('renavam') renavam: string) {
    return this.vehiclesService.findVehicleByRenavam(renavam);
  }

  @Get('chassis/:chassis')
  async findVehicleByChasssis(@Param('chassis') chassis: string) {
    return this.vehiclesService.findVehicleByChasssis(chassis);
  }

  @Patch(':id')
  async updateVehicle(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateVehicle: UpdateVehicleDto,
  ) {
    return this.vehiclesService.updateVehicle(id, updateVehicle);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async softDeleteVehicle(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.softDeleteVehicle(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeVehicle(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.removeVehicle(id);
  }
}
