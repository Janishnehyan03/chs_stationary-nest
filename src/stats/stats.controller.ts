import { Controller, Delete, Get, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../roles/roles.decorator';
import { Role } from '../roles/roles.enum';
import { RolesGuard } from '../roles/roles.guard';

@Controller('stats')
export class StatsController {
  constructor(private readonly dashboardService: StatsService) {}

  @Get()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async getStats() {
    return this.dashboardService.getDashboardStats();
  }

  @Delete('danger-zone/students')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async deleteAllStudents() {
    return this.dashboardService.deleteAllStudents();
  }

  @Delete('danger-zone/all')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async deleteAllAcademicData() {
    return this.dashboardService.deleteAllAcademicData();
  }
}
