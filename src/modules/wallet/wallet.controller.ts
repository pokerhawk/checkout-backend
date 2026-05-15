import { Body, Controller, Get, Post, Query, UseGuards, Request, Patch, ParseIntPipe, } from "@nestjs/common";
import { WalletService } from "./wallet.service";
import { JwtAuthGuard } from "src/modules/auth/guards/jwt-auth.guard";
import { CreateWalletDto, UpdateBalanceDto } from "./dto/wallet.dto";

@UseGuards(JwtAuthGuard)
@Controller('wallet')
export class WalletController {
    constructor(
        private readonly walletService: WalletService
    ){}

//     @Post()
//     async createWallet(
//         @Request() req: any,
//         @Body() body: CreateWalletDto
//     ) {
//         return await this.walletService.create(req.user.id, body);
//     }

//     @Get()
//     async getAllWallets(
//         @Query('rows', ParseIntPipe) rows: number,
//         @Query('page', ParseIntPipe) page: number
//     ) {
//         return await this.walletService.getAll(rows, page);
//     }

//     @Get('byId')
//     async getWalletById(@Request() req: any) {
//         return await this.walletService.getByUserId(req.user.id)
//     }

//     @Patch('blocked-balance')
//     async updateBlockedBalance(@Body() body: UpdateBalanceDto) {
//         return await this.walletService.updateBlockedBalance(body)
//     }

//     @Patch('available-balance')
//     async updateAvailableBalance(@Body() body: UpdateBalanceDto) {
//         return await this.walletService.updateAvailableBalance(body)
//     }   

//     @Patch('withdraw-balance')
//     async withdrawBalance(@Body() body: UpdateBalanceDto) {
//         return await this.walletService.withdrawBalance(body)
//     }
}
