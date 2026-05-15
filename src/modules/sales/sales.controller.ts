import { Body, Controller, Get, ParseIntPipe, Post, Query, UseGuards, Patch, Request } from '@nestjs/common';
import { SalesService } from './sales.service';
import { ApiKeyAuthGuard } from '../auth/guards/apikey-auth.guard';
import { CreateSalesDto } from './dto/create-sales.dto';
import { GetDashboardStatsDto, RefundSaleDto, UpdateSaleDto } from './dto/update-sale-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalParams } from './dto/optional-params.dto';
import { GetSalesStatsDto } from './dto/get-sales-stats.dto';

@Controller('sales')
export class SalesController {
    constructor(
        private readonly salesService: SalesService
    ){}

    @UseGuards(ApiKeyAuthGuard)
    @Post()
    create(
        @Body("payload") body: CreateSalesDto,
    ){
        return this.salesService.create(body);
    }

    @UseGuards(ApiKeyAuthGuard)
    @Post('refund')
    refundSale(
        @Body("payload") body: RefundSaleDto,
    ){
        return this.salesService.refundSale(body);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    userSalesPaginated(
        @Request() req: any,
        @Query('rows', ParseIntPipe) rows: number,
        @Query('page', ParseIntPipe) page: number,
        @Query() optinalParams: OptionalParams
    ){
        return this.salesService.userSalesPaginated(req.user.id, rows, page, optinalParams);
    }

    @UseGuards(JwtAuthGuard)
    @Get('info')
    userSales(
        @Request() req: any,
    ){
        return this.salesService.userSalesInfo(req.user.id);
    }

    @UseGuards(ApiKeyAuthGuard)
    @Get('byId')
    getById(
        @Query('id') id: string,
    ){
        return this.salesService.getById(id);
    }

    @UseGuards(ApiKeyAuthGuard)
    @Patch()
    updateSaleStatus(@Body() updateStatusPayload: UpdateSaleDto){
        return this.salesService.updateSaleStatus(updateStatusPayload);
    }

    @UseGuards(JwtAuthGuard)
    @Get('stats')
    userSalesStats(
        @Request() req: any,
        @Query() query: GetSalesStatsDto,
    ){
        return this.salesService.userSalesStats(req.user.id, query);
    }

    @UseGuards(JwtAuthGuard)
    @Get('dashboard-stats')
    getDashboardStats(
        @Request() req: any,
        @Query() query: GetDashboardStatsDto,
    ){
        return this.salesService.getDashboardStats(req.user.id, query);
    }
}
