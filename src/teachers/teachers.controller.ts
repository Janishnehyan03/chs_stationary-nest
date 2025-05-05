import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CheckPermission } from '../permissions/check-permission.decorator';
import { PermissionsGuard } from '../permissions/permissions.guard';
import { RolesGuard } from '../roles/roles.guard';
import { User } from '../users/schemas/user.schema';
import { CreateTeacherDto } from './dto/teacher.dto';
import { TeachersService } from './teachers.service';

@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Post()
  @CheckPermission('create:teacher')
  async create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  @Post('bulk')
  @CheckPermission('create:teacher')
  async createBulkStudents(@Body() teacherData: User[]) {
    return this.teachersService.createBulkTeachers(teacherData);
  }

  @Get()
  // @CheckPermission('read:teacher')
  async findAll(@Query('search') search: string) {
    return this.teachersService.findAll(search);
  }

  @Get(':id')
  @CheckPermission('read:teacher')
  async findById(@Param('id') id: string) {
    return this.teachersService.findById(id);
  }

  @Put(':id')
  @CheckPermission('update:teacher')
  async update(
    @Param('id') id: string,
    @Body() updateTeacherDto: any,
  ) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @CheckPermission('delete:teacher')
  async delete(@Param('id') id: string) {
    return this.teachersService.delete(id);
  }
}
