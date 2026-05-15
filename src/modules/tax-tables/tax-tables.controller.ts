import { Controller, Get, Param, Request, Query, UseGuards, Body, Post, Patch } from '@nestjs/common';
import { TaxTableService } from './tax-tables.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { AssignTableDto, CreateTaxTableDto, UpdateTaxTableDto } from './dto/tax-table.dto';

@UseGuards(JwtAuthGuard)
@Controller('tax-table')
export class TaxTableController {
  constructor(
      private readonly taxTableService: TaxTableService
  ){}

  @Post()
  create(
    @Request() req: any,
    @Body() body: CreateTaxTableDto,
  ){
      return this.taxTableService.create(req.user.id, body);
  }

  @Patch()
  update(
    @Request() req: any,
    @Body() body: UpdateTaxTableDto,
  ){
      return this.taxTableService.update(req.user.id, body);
  }

  @Post('assign')
  assignTableToUser(
    @Request() req: any,
    @Body() body: AssignTableDto,
  ){
      return this.taxTableService.assignTableToUser(req.user.id, body);
  }

  @Get('list')
  list(
    @Query('rows') rows: number,
    @Query('page') page: number,
    @Query('acquirer') acquirer?: string,
    @Query('baseOnly') baseOnly?: boolean,
    @Query('search') search?: string,
  ){
      return this.taxTableService.list(rows, page, acquirer, baseOnly, search);
  }

  @Get()
  getUserTaxTable(
    @Request() req: any,
    @Query('userId') userId: string
  ){
      return this.taxTableService.getUserTaxTable(req.user.id, userId);
  }

  @Get('byId/:tableId')
  getTaxTableById(
    @Param('tableId') tableId: string
  ){
      return this.taxTableService.getTaxTableById(tableId);
  }

  @Get('sellerTable')
  getSellerTable(
    @Request() req: any,
  ){
      return this.taxTableService.getSellerTable(req.user.id);
  }

  @Get('simulateTax')
  simulateTax(
    @Request() req: any,
    @Query('value') value: string,
    @Query('userId') userId?: string,
  ){
      return this.taxTableService.simulateTax(req.user.id, value, userId);
  }
}
