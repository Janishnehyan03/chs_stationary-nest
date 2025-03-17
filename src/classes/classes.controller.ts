import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { CheckPermission } from 'src/permissions/check-permission.decorator';
import { ClassesService } from './classes.service';
import { CreateClassDto, UpdateClassDto } from './dto/class.dto';

@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @CheckPermission('create:class')
  @UseGuards(AuthGuard)
  async create(@Body() createClassDto: CreateClassDto) {
    try {
      return await this.classesService.create(createClassDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get()
  @CheckPermission('read:class')
  @UseGuards(AuthGuard)
  async findAll() {
    return this.classesService.findAll();
  }

  @Get(':id')
  @CheckPermission('read:class')
  @UseGuards(AuthGuard)
  async findById(@Param('id') id: string) {
    return this.classesService.findById(id);
  }

  @Put(':id')
  @CheckPermission('update:class')
  @UseGuards(AuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateClassDto: UpdateClassDto,
  ) {
    return this.classesService.update(id, updateClassDto);
  }

  @Delete(':id')
  @CheckPermission('delete:class')
  @UseGuards(AuthGuard)
  async delete(@Param('id') id: string) {
    return this.classesService.delete(id);
  }
}
