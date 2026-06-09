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
  Req,
} from '@nestjs/common';
import { BrandsService } from './brands.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  async createBrand(@Body() createBrand: CreateBrandDto, @Req() req: any) {
    const createdBy = req.user?.sub ?? req.user?.id;

    return this.brandsService.createBrand(createBrand, createdBy);
  }

  @Get()
  async findAllBrands() {
    return this.brandsService.findAllBrands();
  }

  @Get(':id')
  async findBrandById(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.findBrandById(id);
  }

  @Patch(':id')
  async updateBrand(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBrand: UpdateBrandDto,
  ) {
    return this.brandsService.updateBrand(id, updateBrand);
  }

  @Delete(':id/soft')
  async softDeleteBrand(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.softDeleteBrand(id);
  }

  @Delete(':id')
  async removeBrand(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.removeBrand(id);
  }
}
