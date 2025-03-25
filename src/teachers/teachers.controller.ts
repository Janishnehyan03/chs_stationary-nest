import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teacher.dto';
import { Roles } from 'src/roles/roles.decorator';
import { Role } from 'src/roles/roles.enum';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/roles/roles.guard';
import { User } from 'src/users/schemas/user.schema';
import { PermissionsGuard } from 'src/permissions/permissions.guard';
import { CheckPermission } from 'src/permissions/check-permission.decorator';

@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)

@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) { }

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
    @Body() updateTeacherDto: UpdateTeacherDto,
  ) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @CheckPermission('delete:teacher')
  async delete(@Param('id') id: string) {
    return this.teachersService.delete(id);
  }
}
