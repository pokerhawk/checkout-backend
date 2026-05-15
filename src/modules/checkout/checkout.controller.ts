import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiKeyAuthGuard } from "../auth/guards/apikey-auth.guard";
import { CheckoutService } from "./checkout.service";
import { ChargebackOwnerEnum, TaxPayerEnum } from "@prisma/client";

@UseGuards(ApiKeyAuthGuard)
@Controller('checkout')
export class CheckoutController {
    constructor(
        private readonly checkoutService: CheckoutService
    ){}

    @Get('banner')
    getBanner(
        @Query('id') id: string,
    ){
        return this.checkoutService.getBanner(id);
    }

    @Get('info')
    businessInfo(){
        return this.checkoutService.businessInfo();
    }

    @Get('marlimTax')
    getMarlimTax(
        @Query('sellerId') sellerId: string,
        @Query('netValue') netValue: number,
        @Query('cardNumber') cardNumber: string,
        @Query('chargebackOwner') chargebackOwner: ChargebackOwnerEnum,
        @Query('taxPayer') taxPayer: TaxPayerEnum,
        @Query('installmentAmount') installmentAmount: number,
    ){
        return this.checkoutService.getMarlimTax(sellerId, netValue, cardNumber, chargebackOwner, taxPayer, installmentAmount)
    }
}

