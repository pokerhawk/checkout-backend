import { Controller, Delete, Get, Param, Request, Query, UseGuards, Body, Post } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('transaction')
export class TransactionController {
    constructor(
        private readonly subSellerService: TransactionService
    ){}

    @Post()
    create(
        @Body() body: any,
    ){
        return this.subSellerService.create(body);
    }

    @Get('bySaleId')
    bySaleId(
        @Query('saleId') saleId: string,
    ){
        return this.subSellerService.bySaleId(saleId);
    }

    @Get()
    getTransactions(
        @Request() req: any,
    ){
        return this.subSellerService.getTransactions(req.user.id);
    }
}
