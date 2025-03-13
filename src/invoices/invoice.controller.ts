import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { Invoice } from './schemas/invoice.schema';
import { Roles } from 'src/roles/roles.decorator';
import { Role } from 'src/roles/roles.enum';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/roles/roles.guard';

@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  create(@Body() invoiceDto: any) {
    return this.invoiceService.create(invoiceDto);
  }

  @Get()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  findAll() {
    return this.invoiceService.findAll();
  }

  @Get(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  findOne(@Param('id') id: string) {
    return this.invoiceService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  update(@Param('id') id: string, @Body() invoiceDto: any) {
    return this.invoiceService.update(id, invoiceDto);
  }

  @Delete(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  delete(@Param('id') id: string) {
    return this.invoiceService.delete(id);
  }

  @Get('user/:userId')
  async getInvoicesByUserId(@Param('userId') userId: string) {
    const { invoices, totalPaidAmount, totalDueAmount } =
      await this.invoiceService.findInvoicesByUserId(userId);

    return {
      invoices,
      totalPaidAmount,
      totalDueAmount,
    };
  }

  @Patch('pay/:id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  payInvoice(
    @Param('id') id: string,
    @Body('amount') amount: number,
    @Body('useBalance') useBalance: boolean,
  ) {
    return this.invoiceService.payInvoice(id, amount, useBalance);
  }

  @Get('overview/data')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  getOverview(
    @Query('filter') filter?: 'day' | 'week' | 'month',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.invoiceService.getInvoiceOverview(filter, startDate, endDate);
  }

  @Get('download/:classId')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async downloadInvoice(@Param('classId') classId: string) {
    return this.invoiceService.getInvoicesByClass(classId);
  }
}
