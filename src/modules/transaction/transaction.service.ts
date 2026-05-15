import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { Client, Sale, TaxTable } from '@prisma/client';
import { ClientService } from 'src/client/client.service';
import { TransactionDto } from 'src/services/marlim/dto/marlim.dto';
import { percentStringToNumber } from 'src/utils/functions';

@Injectable()
export class TransactionService {
    private readonly logger = new Logger(TransactionService.name);
    constructor(
        private readonly prisma: ClientService,
    ){}

    async create(body: any){
        const transaction = await this.prisma.transaction.create({
            data: {
                title: "",
                status: "",
                value: 0,
                externalId: "",
                method: "",
                expirationDate: "",
                saleId: body.saleId,
            }
        })
        return transaction;
    }

    async bySaleId(id: string){
        return await this.prisma.transaction.findMany({
            where: {saleId: id},
            orderBy: {
                expirationDate: 'asc'
            },
            select: {
                id: true,
                title: true,
                status: true,
                value: true,
                saleId: true,
                createdAt: true,
                updatedAt: true,
                method: true,
                pixCode: true,
                pixQRCodeImage: true,
                expirationDate: true
            }
        })
    }

    async getTransactions(id: string){
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const now = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);

        const sales = await this.prisma.sale.findMany({
            where: {
                userId: id,
                createdAt: {
                    gte: sevenDaysAgo,
                    lte: now,
                }
            },
            orderBy: {
                createdAt: 'asc'
            },
            select: {
                id: true,
                Transactions: {
                    orderBy: {createdAt: 'asc'},
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        method: true,
                        value: true,
                        createdAt: true,
                        updatedAt: true,
                        expirationDate: true,
                    }
                },
                status: true,
                createdAt: true,
                updatedAt: true,
                value: true,
            }
        })

        let transactions = [];

        for(let i in sales){
            const sale = sales[i];
            transactions.push(sale.Transactions);
        }

        return transactions;
    }

    async handleMarlimSaleTransactions(payload: TransactionDto, marlimTransaction: any, sale: Sale, client: Client, baseTaxTable: TaxTable, taxTable: TaxTable, cbkTable: TaxTable,creditCardBrand: string, installments: number, sellerId: string, cbk: boolean){
        const platformPercentage = percentStringToNumber(taxTable[creditCardBrand][installments]);
        const marlimPercentage = percentStringToNumber(baseTaxTable[creditCardBrand][installments]);
        const cbkPercentage = percentStringToNumber(cbkTable[creditCardBrand][installments]);
        const platformCut = Number(payload.amount * (platformPercentage / 100));
        const marlimCut = Number(payload.amount * (marlimPercentage / 100));
        const cbkCut = Number(payload.amount * (cbkPercentage / 100));
        const fullValue = cbk? payload.net_value + platformCut + marlimCut + cbkCut: payload.net_value + platformCut + marlimCut;
        this.logger.log("DB: Creating Marlim Transactions");
        this.logger.log(`${fullValue} and ${payload.amount} must be equal`);

        const platformUser = await this.prisma.user.findFirst({where: {userType: 'owner'}});
        // const seller = await this.prisma.user.findFirst({where: {id: sellerId}});

        // const [establishmentBalance, platformBalance] = await this.prisma.$transaction([
        //     this.prisma.balance.findUnique({where: {establishmentId: seller.establishmentId}}),
        //     this.prisma.balance.findUnique({where: {establishmentId: platformUser.establishmentId}}),
        // ]);

        const transactions = await this.prisma.$transaction([
            this.prisma.transaction.create({
                data: {
                    title: 'Marlim: userCut',
                    method: marlimTransaction.payment_method,
                    status: marlimTransaction.status,
                    payload: marlimTransaction,
                    value: payload.net_value,
                    expirationDate: marlimTransaction.date_created,
                    externalId: marlimTransaction.transaction_id,
                    saleId: sale.id,
                    userId: sellerId,
                }
            }),
            this.prisma.transaction.create({
                data: {
                    title: 'Marlim: platformCut',
                    method: marlimTransaction.payment_method,
                    status: marlimTransaction.status,
                    value: platformCut,
                    expirationDate: marlimTransaction.date_created,
                    saleId: sale.id,
                    userId: platformUser.id
                }
            }),
            this.prisma.transaction.create({
                data: {
                    title: 'Marlim: marlimCut',
                    method: marlimTransaction.payment_method,
                    status: marlimTransaction.status,
                    value: marlimCut,
                    expirationDate: marlimTransaction.date_created,
                    saleId: sale.id,
                }
            }),

            // this.prisma.balance.update({
            //     where: {userId: sellerId},
            //     data: {totalBlocked: Number(establishmentBalance.totalBlocked) + payload.net_value}
            // }),
            // this.prisma.balance.update({
            //     where: {userId: platformUser.id},
            //     data: {totalBlocked: Number(platformBalance.totalBlocked) + platformCut}
            // })
        ])

        this.logger.log(transactions);
        return HttpStatus.OK;
    }
}

