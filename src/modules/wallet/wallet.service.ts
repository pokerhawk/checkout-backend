import { HttpStatus, Injectable } from "@nestjs/common";
import { ClientService } from "src/client/client.service";
import { CreateWalletDto, UpdateBalanceDto } from "./dto/wallet.dto";
import { paginated, skipOption } from "src/utils/pagination/pagination";

@Injectable()
export class WalletService {
    constructor(private readonly prisma: ClientService) {}

//    async create(loggedUserId: string, body: CreateWalletDto) {
//        const {acquirer} = body;

//        //TODO: request to create external-account

//        const balances = acquirer.map((acquirer) => ({acquirer}));

//        const wallet = await this.prisma.wallet.create({
//            data: {
//                userId: loggedUserId,
//                balances: {
//                    create: balances
//                }
//            },
//            include: {
//                balances: true
//            }
//        })

//        if (!wallet) return HttpStatus.BAD_REQUEST
//        return HttpStatus.OK

//    }

//    async getByUserId(id: string) {
//        if (!id) return HttpStatus.BAD_REQUEST
//        return await this.prisma.wallet.findUnique({where: {userId: id}})
//    }

//    async getAll(rows: number, page: number) {
//        const [wallets, walletsCount] = await this.prisma.$transaction([
//            this.prisma.wallet.findMany({
//                take: rows,
//                skip: skipOption(rows, page),
//                orderBy: {
//                    createdAt: 'desc'
//                },
//                include: {
//                    balances: true
//                }
//            }),
//            this.prisma.wallet.count()
//        ])

//        return paginated(wallets, walletsCount, page, rows)
//    }

//    async updateBlockedBalance(body: UpdateBalanceDto) {
//        const { sellerId, acquirer, value } = body;

//        return await this.prisma.$transaction(async (tx) => {
//            const wallet = await tx.wallet.findUnique({where: {userId: sellerId}});

//            if (!wallet) return HttpStatus.BAD_REQUEST;

//            const balance = await tx.walletBalance.update({
//                where: {
//                    walletId_acquirer: {
//                        walletId: wallet.id,
//                        acquirer: acquirer
//                    }
//                },
//                data: {
//                    blocked: {
//                        increment: value
//                    }
//                }
//            });

//            if (!balance) return HttpStatus.BAD_REQUEST;

//            const updatedWallet = await tx.wallet.update({
//                where: {id: wallet.id},
//                data: {
//                    totalBlocked: {
//                        increment: value
//                    }
//                }
//            });

//            if (!updatedWallet) return HttpStatus.BAD_REQUEST;

//            return HttpStatus.OK
//        })
//    }

//    async updateAvailableBalance(body: UpdateBalanceDto) {
//        const { sellerId, acquirer, value } = body;
    
//        return await this.prisma.$transaction(async (tx) => {
//            const wallet = await tx.wallet.findUnique({
//                where: {userId: sellerId},
//                include: {balances: true}
//            });
    
//            if (!wallet || wallet.totalBlocked.lt(value)) return HttpStatus.BAD_REQUEST;

//            const blockedBalance = wallet.balances.find((balance) => balance.acquirer === acquirer);

//            if (!blockedBalance || blockedBalance.blocked.lt(value)) return HttpStatus.BAD_REQUEST;
    
//            const balance = await tx.walletBalance.update({
//                where: {
//                    walletId_acquirer: {
//                        walletId: wallet.id,
//                        acquirer: acquirer,
//                    }
//                },
//                data: {
//                    available: {
//                        increment: value
//                    },
//                    blocked: {
//                        decrement: value
//                    }
//                }
//            });
    
//            if (!balance) return HttpStatus.BAD_REQUEST;
    
//            const updatedWallet = await tx.wallet.update({
//                where: {id: wallet.id},
//                data: {
//                    totalAvailable: {
//                        increment: value
//                    },
//                    totalBlocked: {
//                        decrement: value
//                    }
//                }
//            });

//            if (!updatedWallet) return HttpStatus.BAD_REQUEST;

//            return HttpStatus.OK;
//        })
//    }

//    async withdrawBalance(body: UpdateBalanceDto) {
//        const { sellerId, acquirer, value } = body;

//        return await this.prisma.$transaction(async (tx) => {
//            const wallet = await tx.wallet.findUnique({
//                where: {userId: sellerId},
//                include: {balances: true}
//            });

//            if (!wallet || wallet.totalAvailable.lt(value)) return HttpStatus.BAD_REQUEST;

//            const availableBalance = wallet.balances.find((balance) => balance.acquirer === acquirer);

//            if (!availableBalance || availableBalance.available.lt(value)) return HttpStatus.BAD_REQUEST;

//            const balance = await tx.walletBalance.update({
//                where: {
//                    walletId_acquirer: {
//                        walletId: wallet.id,
//                        acquirer: acquirer
//                    }
//                },
//                data: {
//                    available: {
//                        decrement: value
//                    }
//                }
//            });

//            if (!balance) return HttpStatus.BAD_REQUEST;

//            const updatedWallet = await tx.wallet.update({
//                where: {id: wallet.id},
//                data: {
//                    totalAvailable: {
//                        decrement: value
//                    }
//                }
//            });

//            if (!updatedWallet) return HttpStatus.BAD_REQUEST;

//            return HttpStatus.OK
//        })
//    }
}
