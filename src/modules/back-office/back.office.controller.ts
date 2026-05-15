import { Body, Controller, Get, Param, Post, UseGuards, Patch, Request, Query } from '@nestjs/common';
import { BackOfficeService } from './back.office.service';
import { loginProps } from '../auth/auth.service';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { ApiKeyAuthGuard } from '../auth/guards/apikey-auth.guard';
import { TaxTableService } from '../tax-tables/tax-tables.service';
import { SubSellerStatusEnum, TransactionStatus, UpdateSubSellerDto } from '../../services/marlim/dto/marlim.dto';
import { BackOfficeTaxTableDto } from '../tax-tables/dto/tax-table.dto';
import { MarlimService } from 'src/services/marlim/marlim.service';

@UseGuards(ApiKeyAuthGuard)
@Controller('back-office')
export class BackOfficeController {
    constructor(
        private readonly backOfficeService: BackOfficeService,
        private readonly taxTableService: TaxTableService,
        private readonly marlimService: MarlimService,
    ){}

    @Post('register')
    registerAccount(
        @Body() body: any // TODO: type
    ){
        return this.backOfficeService.registerAccount(body);
    }

    @Post('registerOwner')
    registerOwnerAccount(
        @Body() body: any // TODO: type
    ){
        return this.backOfficeService.registerOwnerAccount(body);
    }

    @Patch('updateUserAccess')
    updateUserAccountAccess(
        @Request() req: any,
        @Body() body: UpdateUserAccessDto
    ){
        return this.backOfficeService.updateUserAccountAccess(req.user.id, body);
    }

    @Patch('updateUserPassword')
    updateUserAccountPassword(
        @Body() body: any
    ){
        return this.backOfficeService.updateUserAccountPassword(body.email, body.password, body.code);
    }

    @Get('manualGenerateQrCode')
    generate2FA(
        @Param() userId: string
    ){
        return this.backOfficeService.manualGenerate2FA(userId);
    }

    @Post('manualVerify2Fa')
    verify2FA(
        @Body() body: loginProps
    ){
        return this.backOfficeService.manualVerify2FA(body);
    }

    @Get('manual2FaCode')
    manual2FaCode(
        @Query('email') email: string
    ){
        return this.backOfficeService.manualGenerate2FaCode(email);
    }

    @Get('sellerTable')
    taxtable(
        @Query('sellerId') sellerId: string
    ){
        return this.taxTableService.getSellerTable(sellerId);
    }

    @Get('sellerTableSimulated')
    taxtableSimulated(
        @Query('sellerId') sellerId: string,
        @Query('value') value: string,
    ){
        return this.taxTableService.simulateTax(sellerId, value);
    }

    @Get('cnpjaInfo')
    getCnpjaInfo(
        @Query('cnpj') cnpj: string,
    ){
        return this.backOfficeService.getCnpjaInfo(cnpj);
    }

    @Post('marlimSubSeller')
    marlimSubSeller(
        @Body() body: any,
    ){
        return this.backOfficeService.marlimSubSeller(body);
    }

    @Get('getMarlimSubSellers')
    getMarlimSubSeller(
        @Query('sub_seller_id') sub_seller_id: string,
        @Query('status') status: SubSellerStatusEnum,
        @Query('date_created') date_created: string,
        @Query('date_updated') date_updated: string,
        @Query('count') count: number,
        @Query('page') page: number,
    ){
        return this.backOfficeService.getMarlimSubSeller(sub_seller_id, status, date_created, date_updated, count, page);
    }

    @Post('updateMarlimSubSellerInfo')
    updateMarlimSubSellerInfo(
        @Body() body: {establishmentId: string} & UpdateSubSellerDto,
    ){
        return this.backOfficeService.updateMarlimSubSellerInfo(body);
    }

    @Post('createOrUpdateChargeBackTable')
    createOrUpdateChargeBackTable(
        @Body() body: BackOfficeTaxTableDto,
    ){
        return this.backOfficeService.createOrUpdateChargeBackTable(body);
    }

    @Get('marlimTransaction')
    getMarlimTransaction(
        @Query('transactionId') transactionId: string,
        @Query('status') status: TransactionStatus,
        @Query('date_created') date_created: string,
        @Query('date_updated') date_updated: string,
        @Query('item_id') item_id: string,
        @Query('count') count: number,
        @Query('page') page: number,
    ){
        return this.marlimService.getTransactions({transactionId, status, date_created, date_updated, item_id, count, page});
    }
}
