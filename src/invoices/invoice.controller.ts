import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../roles/roles.decorator';
import { Role } from '../roles/roles.enum';
import { RolesGuard } from '../roles/roles.guard';
import { InvoiceService } from './invoice.service';
import { Invoice } from './schemas/invoice.schema';

@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) { }

  @Post()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  create(@Body() invoiceDto: any) {
    return this.invoiceService.create(invoiceDto);
  }

  @Get()
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  findAll(@Query('limit') limit: number = 20) {
    return this.invoiceService.findAll(limit);
  }

  @Get(':id')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  findOne(@Param('id') id: string) {
    return this.invoiceService.findOne(id);
  }

  @Get('purchases/all')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async getAllPurchases(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.invoiceService.getAllPurchases({
      page,
      limit,
      search,
    });
  }
  @Get('search/data')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async searchInvoices(@Query('search') search: string): Promise<Invoice[]> {
    return this.invoiceService.searchInvoices(search);
  }


  // Total Paid - Only paid invoices
  @Get('paid/all')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async getAllPaidInvoices(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.invoiceService.getPaidInvoices({
      page,
      limit,
      search,
    });
  }

  // Total Due - Only unpaid or partially paid invoices
  @Get('due/all')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async getAllDueInvoices(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.invoiceService.getDueInvoices({
      page,
      limit,
      search,
    });
  }

  // Student Balances - Aggregated student balances
  @Get('students/balances')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async getStudentBalances(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.invoiceService.getStudentBalances({
      page,
      limit,
      search,
    });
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
    @Body('method') method: 'cash' | 'online' | 'balance' | 'other',
    @Body('useBalance') useBalance: boolean = false,
  ) {
    return this.invoiceService.payInvoice(id, amount, method, useBalance);
  }

  @Patch('bulk-pay/:userId')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  bulkPayInvoices(
    @Param('userId') userId: string,
    @Body('amount') amount: number,
    @Body('method') method: 'cash' | 'online' | 'balance' | 'other',
    @Body('useBalance') useBalance: boolean = false,
  ) {
    return this.invoiceService.bulkPayInvoices(userId, amount, method, useBalance);
  }

  @Patch('edit-payment/:invoiceId/:paymentId')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  editPayment(
    @Param('invoiceId') invoiceId: string,
    @Param('paymentId') paymentId: string,
    @Body('newAmount') newAmount: number,
    @Body('newMethod') newMethod: 'cash' | 'online' | 'balance' | 'other',
  ) {
    return this.invoiceService.editPayment(
      invoiceId,
      paymentId,
      newAmount,
      newMethod,
    );
  }

  @Get('overview/data')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  getOverview(
    @Query('filter') filter?: 'day' | 'week' | 'month' | 'year',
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
  @Get('report/all')
  @Roles(Role.Admin)
  @UseGuards(AuthGuard, RolesGuard)
  async calculateProfit() {
    return this.invoiceService.getShopSalesReport();
  }
}
