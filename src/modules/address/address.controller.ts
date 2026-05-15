import { Body, Controller, Get, Post, Query, Request, UseGuards } from "@nestjs/common";
import { AddressService } from "./address.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateAddressDto, UpdateAddressDto } from "./dto/address.dto";

@UseGuards(JwtAuthGuard)
@Controller('address')
export class AddressController {
    constructor(
        private readonly addressService: AddressService
    ){}

    @Post()
    createAddress(
        @Request() req: any,
        @Body() payload: CreateAddressDto,
    ){
        return this.addressService.createAddress(req.user.id, payload);
    }

    @Post('update')
    updateAddress(
        @Request() req: any,
        @Body() payload: UpdateAddressDto,
    ){
        return this.addressService.updateAddress(req.user.id, payload);
    }

    @Get()
    getAddress(
        @Request() req: any,
        @Query('userId') userId: string,
    ){
        return this.addressService.getAddress(req.user.id, userId);
    }
}
