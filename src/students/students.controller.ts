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
import { StudentsService } from './students.service';
import { User } from 'src/users/schemas/user.schema';
import { Roles } from 'src/roles/roles.decorator';
import { Role } from 'src/roles/roles.enum';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/roles/roles.guard';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async createStudent(@Body() studentData: Partial<User>) {
    return this.studentsService.createStudent(studentData);
  }

  @Post('bulk')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async createBulkStudents(@Body() studentsData: User[]) {
    return this.studentsService.createBulkStudents(studentsData);
  }
  @Get()
  // @Roles(Role.Admin)
  // @UseGuards(AuthGuard, RolesGuard)
  async getStudents(@Query('search') search?: string) {
    return this.studentsService.getStudents(search);
  }

  @Get(':id')
  async getStudentById(@Param('id') id: string) {
    return this.studentsService.getStudentById(id);
  }

  @Put(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async updateStudent(
    @Param('id') id: string,
    @Body() updateData: Partial<User>,
  ) {
    return this.studentsService.updateStudent(id, updateData);
  }

  @Delete(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async deleteStudent(@Param('id') id: string) {
    return this.studentsService.deleteStudent(id);
  }
}
