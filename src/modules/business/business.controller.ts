import { Controller, Request, UseGuards, Body, Post, Get, Param, Query } from '@nestjs/common';
import { BusinessService } from './business.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { AssignEstablishmentDto, CreateEstablishmentAndUserDto, CreateEstablishmentDto, GetEstablishmentsFilterDto, UpdateEstablishmentDto, UpdateEstStatusDto } from './dto/business.dto';

@UseGuards(JwtAuthGuard)
@Controller('business')
export class BusinessController {
    constructor(
        private readonly businessService: BusinessService
    ){}

    @Post('createEstablishment')
    createBusiness(
        @Request() req: any,
        @Body() body: CreateEstablishmentDto
    ){
        return this.businessService.createEstablishment(req.user.id, body);
    }

    @Post('createEstablishmentAndUser')
    createEstablishmentAndUser(
        @Request() req: any,
        @Body() body: CreateEstablishmentAndUserDto
    ){
        return this.businessService.createEstablishmentAndUser(req.user.id, body);
    }

    @Post('updateEstablishment/:userId')
    updateEstablishment(
        @Request() req: any,
        @Param('userId') userId: string,
        @Body() body: UpdateEstablishmentDto
    ){
        return this.businessService.updateEstablishment(req.user.id, userId, body);
    }

    @Post('assignEstablishment')
    assignUserToEstablishment(
        @Body() body: AssignEstablishmentDto
    ){
        return this.businessService.assignUserToEstablishment(body);
    }

    @Get('list')
    getEstablishments(
        @Request() req: any,
        @Query() query: GetEstablishmentsFilterDto,
    ){
        return this.businessService.getEstablishments(req.user.id, query);
    }

    @Get('byId')
    getEstablishmentById(
        @Request() req: any,
        @Query('userId') userId: string,
        @Query('estId') estId: string,
    ){
        return this.businessService.getEstablishmentById(req.user.id, userId, estId);
    }

    @Get('info')
    info(
        @Request() req: any,
    ){
        return this.businessService.info(req.user.id);
    }

    @Post('updateEstablishment/status/:estId')
    updateEstablishmentActiveStatus(
        @Request() req: any,
        @Param('estId') estId: string,
        @Body() body: UpdateEstStatusDto
    ){
        return this.businessService.updateEstablishmentActiveStatus(req.user.id, estId, body.active);
    }

    @Post('createBankAccount')
    createBankAccount(
        @Request() req: any,
        @Body() body: any // TODO: type
    ){
        return this.businessService.createBankAccount(req.user.id, body);
    }

    @Post('updateBankAccount')
    updateBankAccount(
        @Request() req: any,
        @Body() body: any // TODO: type
    ){
        return this.businessService.updateBankAccount(req.user.id, body);
    }

    @Get('getBankAccount')
    getBankAccount(
        @Request() req: any,
        @Query('userId') userId: string,
    ){
        return this.businessService.getBankAccounts(req.user.id, userId);
    }
}
