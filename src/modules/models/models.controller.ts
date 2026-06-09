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
import { ModelsService } from './models.service';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  async createModel(@Body() createModel: CreateModelDto, @Req() req: any) {
    const createdBy = req.user?.sub ?? req.user?.id;

    return this.modelsService.createModel(createModel, createdBy);
  }

  @Get()
  async findAllModel() {
    return this.modelsService.findAllModel();
  }

  @Get(':id')
  async findModelById(@Param('id', ParseIntPipe) id: number) {
    return this.modelsService.findModelById(id);
  }

  @Patch(':id')
  async updateModel(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateModel: UpdateModelDto,
  ) {
    return this.modelsService.updateModel(id, updateModel);
  }

  @Delete(':id/soft')
  async softDeleteModel(@Param('id', ParseIntPipe) id: number) {
    return this.modelsService.softDeleteModel(id);
  }

  @Delete(':id')
  async removeModel(@Param('id', ParseIntPipe) id: number) {
    return this.modelsService.removeModel(id);
  }
}
