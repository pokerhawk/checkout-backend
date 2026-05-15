import { HttpStatus, Injectable, InternalServerErrorException, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { CreateSalesDto } from './dto/create-sales.dto';
import { GetDashboardStatsDto, RefundSaleDto, UpdateSaleDto } from './dto/update-sale-status.dto';
import { paginated, skipOption } from 'src/utils/pagination/pagination';
import * as T from 'src/utils/handlePayload/sales/handler';
import { MarlimService } from 'src/services/marlim/marlim.service';
import { Prisma, CreditCard, Sale } from '@prisma/client';
import { convertUTCtoSaoPauloTime, creditCardNumberToBrand, creditCardNumberToBrandDB, percentStringToNumber, removeSpaces } from 'src/utils/functions';
import { OptionalParams } from './dto/optional-params.dto';
import { GetSalesStatsDto } from './dto/get-sales-stats.dto';
import { transformToDate } from 'src/utils/date/adjust-date';
import { TransactionPayloadI } from 'src/types/transaction.type';
import { TransactionService } from '../transaction/transaction.service';

@Injectable()
export class SalesService {
    private readonly logger = new Logger(SalesService.name);
    constructor(
        private readonly prisma: ClientService,
        private readonly transactionService: TransactionService,
        private readonly marlimService: MarlimService,
    ){}

    async create(body: CreateSalesDto){
        const { seller, externalAccounts, taxTable, baseTaxTable, cbkTable, link } = await this.prisma.$transaction(async (tx) => {
            const seller = await tx.user.findUnique({where: {id: body.sellerId}, include: {Establishment: true}});

            if(!seller || !seller.Establishment)throw new NotFoundException('Usuário ou estabelecimento não encontrado');

            const externalAccounts = await tx.externalAccounts.findMany({where: {establishmentId: seller.establishmentId}});
            const taxTable = await tx.taxTable.findUnique({where: {id: seller.Establishment.taxTableId}});
            const baseTaxTable = await tx.taxTable.findUnique({where: {id: taxTable.baseTableId}});
            const cbkTable = await tx.taxTable.findFirst({where: {isChargeBackTable: true, acquirer: 'marlin'}});
            const link = await tx.link.findFirst({where: {id: body.linkId}});
            
            if(!taxTable || !baseTaxTable)throw new NotFoundException('Tabela de Taxas não encontrada');
            return {seller, externalAccounts, taxTable, baseTaxTable, cbkTable, link};
        });

        if(['sub_seller', 'co_seller'].includes(seller.userType))body.sellerId = seller.Establishment.ownerId;
        if(!seller.Establishment.active)throw new UnauthorizedException("Estabelecimento desativado");

        let client = await this.prisma.client.findFirst({
            where: {
                cpf_cnpj: body.client.document,
                userId: body.sellerId,
            }
        })

        if(!client){
            client = await this.prisma.client.create({ // TODO: add client phone
                data: {
                    name: body.client.name,
                    email: body.client.email,
                    cpf_cnpj: body.client.document,
                    userId: body.sellerId,
                    Address: {
                        create: {
                            ddd: body.client.phone.slice(0, 2),
                            phone: body.client.phone.slice(2),
                            zipcode: body.client.address.zipCode,
                            state: body.client.address.state,
                            city: body.client.address.city,
                            address: body.client.address.street,
                            neighborhood: body.client.address.neighborhood,
                            number: body.client.address.number,
                            complement: body.client.address.complement,
                        },
                    },
                }
            })
        }

        let creditCard: CreditCard;
        const creditCardBrand = creditCardNumberToBrandDB(body.client.creditCard.cardNumber);

        //Check if credit card exists then handle
        if(body.client.creditCard){
            creditCard = await this.prisma.creditCard.findUnique({where: {number: body.client.creditCard.cardNumber}})
            if(!creditCard){
                const expiryDate = `${body.client.creditCard.expiryYear}-${body.client.creditCard.expiryMonth}`;
                creditCard = await this.prisma.creditCard.create({
                    data: {
                        holder: body.client.creditCard.cardHolder,
                        number: body.client.creditCard.cardNumber,
                        brand: creditCardBrand,
                        expiration: expiryDate,
                        cvv: body.client.creditCard.cvv,
                        clientId: client.id
                    }
                })
            }
        }

        // Create Sale
        const sale = await this.prisma.sale.create({
            data: {
                value: body.salePrice,
                baseValue: link.price,
                paymentMethod: body.paymentMethod,
                recipient: body.recipient,
                recipientName: body.recipientName??body.recipientName,
                recipient_cpf_cnpj: body.recipientDocument??body.recipientDocument,
                // TODO: add: recipientEmail and recipientPhone / prisma
                linkId: body.linkId,
                establishmentId: seller.Establishment.id,
                clientId: client.id,
                productInfo: JSON.stringify(body.travelData),
                subSellerId: seller.userType === 'sub_seller'? seller.id: undefined,
                userId: body.sellerId,
                creditCardBrand: creditCardBrand?? creditCardBrand,
                installments: body.client.creditCard.installments,
            }
        })

        //Marlim Logic
        const [ft, lt] = await this.prisma.$transaction([
            this.prisma.sale.findFirst({
                where: {clientId: client.id},
                orderBy: {createdAt: 'asc'},
                select: {createdAt: true}
            }),
            this.prisma.sale.findFirst({
                where: {clientId: client.id},
                orderBy: {createdAt: 'desc'},
                select: {createdAt: true}
            }),
        ])
        const marlimExternalAccount = externalAccounts.find(account => account.type === 'marlim');
        const createmarlimTransactionPayload = T.handleCreateMarlimTransactionPayload(body, link, seller, client, ft.createdAt, lt.createdAt, seller.Establishment, creditCard, taxTable, baseTaxTable, cbkTable, marlimExternalAccount);
        this.logger.log("Marlim Transaction Payload:");
        this.logger.log(createmarlimTransactionPayload);
        this.logger.log(createmarlimTransactionPayload.split);
        const marlimTransaction = await this.marlimService.createTransaction(createmarlimTransactionPayload);
        this.logger.log("Marlim Transaction Response:");
        this.logger.log(marlimTransaction);

        if(!marlimTransaction.success){
            await this.prisma.sale.update({
                where: {id: sale.id},
                data: {status: 'cancelled'}
            })
            return {
                saleId: sale.id,
                status: "cancelled",
                statusMessage: "Venda cancelada, falha na comunicação, tente novamente mais tarde"
            };
        }

        await this.transactionService.handleMarlimSaleTransactions(
            createmarlimTransactionPayload,
            marlimTransaction.data,
            sale,
            client,
            baseTaxTable,
            taxTable,
            cbkTable,
            creditCard.brand,
            body.client.creditCard.installments,
            body.sellerId,
            seller.Establishment.cbkGuarantee
        );


        await this.prisma.sale.update({
            where: {id: sale.id},
            data: {
                statusMessage: T.marlimAcquirerStatusCodeToMessage(marlimTransaction.data.acquirer_status_code) ?? marlimTransaction.data.acquirer_status_code,
                status: ['rejected','refused'].includes(marlimTransaction.data.status)? 'denied':
                    marlimTransaction.data.status == 'failed'? 'cancelled':
                    marlimTransaction.data.status == 'review'? 'pending':
                    marlimTransaction.data.status == 'paid'? 'confirmed':
                    'pending'
            }
        })

        await this.prisma.link.update({
            where: {id: body.linkId},
            data: {status: 'disabled'}
        });
        return {
            saleId: sale.id,
            status: sale.status,
            statusMessage: sale.statusMessage,
        };
    }

    async refundSale(body: RefundSaleDto){
        const transaction = await this.prisma.transaction.findMany({where: {saleId: body.saleId}});
        let transactionId ="";
        for(let i in transaction){
            if(transaction[i].externalId != null){
                transactionId = transaction[i].externalId;
                break;
            }
        }        
        const refund = await this.marlimService.refundTransaction(transactionId);
        if(!refund)return HttpStatus.BAD_REQUEST;

        await this.prisma.sale.update({
            where: { id: body.saleId },
            data: { status: 'cancelled' }
        })

        this.logger.log("Refunding:");
        this.logger.log(refund);
        return HttpStatus.OK;
    }

    async getById(id: string){
        const sale = await this.prisma.sale.findUnique({
            where: {id: id},
            select: {
                id: true,
                userId: true,
                value: true,
                baseValue: true,
                paymentMethod: true,
                status: true,
                statusMessage: true,
                linkId: true,
                recipient: true,
                recipientName: true,
                recipient_cpf_cnpj: true,
                installments: true,
                creditCardBrand: true,
                createdAt: true,
                updatedAt: true,
                Transactions: true,
                Establishment: {
                    select: {
                        fullName_SocialReason: true,
                    }
                },
                Client: {
                    select: {
                        name: true,
                        email: true,
                        cpf_cnpj: true,
                        Address: {
                            select: {
                                ddd: true,
                                phone: true,
                            }
                        },
                        CreditCard: {
                            select: {
                                number: true,
                            }
                        }
                    }
                }
            }
        });

        if(!sale)throw new InternalServerErrorException("Busca pela sale na DB falhou");
        const { userId, Transactions, ...newSale } = sale;
        const { CreditCard, ...newClient } = sale.Client;

        // Converting UTC time to Sao Paulo
        sale.createdAt = convertUTCtoSaoPauloTime(sale.createdAt);
        sale.updatedAt = convertUTCtoSaoPauloTime(sale.updatedAt);

        let transactionInReview = sale.status == 'pending'? true: false;
        let creditCardUsed = undefined;
        if(sale.Client.CreditCard[0]?.number)creditCardUsed = { number: `************${sale.Client.CreditCard[0].number.slice(-4)}`, brand: creditCardNumberToBrand(sale.creditCardBrand) };

        if(sale.Transactions.length != 0){
            // Check if transaction is in review
            const transactionPayload = Transactions[0]?.payload as unknown as TransactionPayloadI;
            const creditCards = sale.Client.CreditCard;

            for(let i in Transactions){
                if(
                    ['paid', 'refunded', 'chargeback', 'refused', 'failed', 'rejected'].includes(Transactions[i].status) &&
                    ['pending', 'confirmed', 'cancelled', 'denied'].includes(sale.status)
                )transactionInReview = false;
                if(Transactions[i].status === 'review' && sale.status === 'pending')transactionInReview = true;
            }
            // Mask credit card number
            if(creditCardUsed != undefined){
                for(let i in creditCards){
                    const creditCardNumber = removeSpaces(creditCards[i].number);

                    if(transactionPayload?.card_first_digits && creditCardNumber.startsWith(transactionPayload.card_first_digits)){
                        creditCardUsed.number = `************${creditCardNumber.slice(-4)}`;
                        creditCardUsed.brand = creditCardNumberToBrand(creditCardNumber);
                    }
                }
            }
        }


        return {
            ...newSale,
            sellerId: userId,
            baseValue: sale.baseValue,
            transactionInReview,
            Client:{
                ...newClient,
                creditCardUsed
            }
        };
    }

    async userSalesPaginated(id: string, rows:number, page:number, optionalParams: OptionalParams){
        // Busca o usuário pelo id e verifica o userType
        const user = await this.prisma.user.findUnique({where:{id}});

        let whereOptions: any = {};
        if (['admin', 'owner'].includes(user.userType)) {
            if(optionalParams.businessId)whereOptions = { ...whereOptions, establishmentId: optionalParams.businessId };
        } else if(['sub_seller', 'co_seller'].includes(user.userType)){
            whereOptions = { userId: user.ownerId };
        } else {
            whereOptions = { userId: id };
        }

        if(optionalParams.status)whereOptions = {...whereOptions, status: optionalParams.status};
        if(optionalParams.fromDate)whereOptions = {...whereOptions, createdAt: { ...whereOptions.createdAt, gte: transformToDate(optionalParams.fromDate, 'gte')}};
        if(optionalParams.toDate)whereOptions = {...whereOptions, createdAt: { ...whereOptions.createdAt, lte: transformToDate(optionalParams.toDate, 'lte')}};

        const [sales, salesCount] = await this.prisma.$transaction([
            this.prisma.sale.findMany({
                where: whereOptions,
                orderBy: {
                    createdAt: 'desc'
                },
                take: rows,
                skip: skipOption(rows, page),
                select:{
                    id: true,
                    value: true,
                    baseValue: true,
                    createdAt: true,
                    Establishment: true,
                    Transactions: {
                        select: {
                            value: true,
                        }
                    },
                    status: true,
                    Client: true
                }
            }),
            this.prisma.sale.count({
                where: whereOptions
            })
        ])

        const salesWithFees = sales.map((sale: any) => ({
            ...sale,
            createdAt: convertUTCtoSaoPauloTime(sale.createdAt),
            fee: sale.baseValue != null ? (sale.value - sale.baseValue) : 0,
            netValue: sale.baseValue ?? 0,
        }));

        return paginated(salesWithFees, salesCount, page, rows);
    }

    async userSalesInfo(userId: string){
        let sales: Sale[] & any;
        let whereOptions: Prisma.SaleWhereInput = { userId: userId };

        const user = await this.prisma.user.findUnique({where:{id: userId}, include: {Establishment: true}});
        const taxTable = await this.prisma.taxTable.findUnique({where:{id: user.Establishment.taxTableId}});
        const baseTable = await this.prisma.taxTable.findUnique({where:{id: taxTable.baseTableId}});

        if(['sub_seller', 'co_seller'].includes(user.userType))whereOptions = { userId: user.ownerId };
        sales = await this.prisma.sale.findMany({
            where: whereOptions,
            orderBy: {createdAt: 'desc'},
            select: {
                status: true,
                value: true,
                createdAt: true,
                updatedAt: true,
                creditCardBrand: true,
                installments: true,
                Client: {
                    select: {name: true},
                },
                Transactions: {
                    select: {
                        title: true,
                        status: true,
                        value: true,
                        method: true,
                        updatedAt: true,

                    }
                }
            }
        })

        for(let i in sales){
            const percentage = percentStringToNumber(baseTable[sales[i].creditCardBrand][sales[i].installments])
            + percentStringToNumber(taxTable[sales[i].creditCardBrand][sales[i].installments]);

            const baseValue = Math.ceil((sales[i].value * 100) / (100 + percentage));

            sales[i].createdAt = convertUTCtoSaoPauloTime(sales[i].createdAt);
            sales[i].updatedAt = convertUTCtoSaoPauloTime(sales[i].updatedAt);
            sales[i] = { baseValue, ...sales[i] };
        }

        return sales;
    }

    async updateSaleStatus(updateStatusPayload: UpdateSaleDto){
        const update = await this.prisma.sale.update({
            where:{id: updateStatusPayload.saleId},
            data: {status: updateStatusPayload.status}
        })

        if(!update)
            return HttpStatus.BAD_REQUEST
        return HttpStatus.OK
    }

    async userSalesStats(id: string, query: GetSalesStatsDto) {
        let whereOptions: any = {};
        const user = await this.prisma.user.findUnique({where: {id}});
        if(['admin', 'owner'].includes(user.userType)){
            if(query.establishmentId) whereOptions = { establishmentId: query.establishmentId };
        } else if(['sub_seller', 'co_seller'].includes(user.userType)){
            whereOptions = { userId: user.ownerId };
        } else {
            whereOptions = { userId: id };
        }

        if(query.fromDate) whereOptions = { ...whereOptions, createdAt: { ...whereOptions.createdAt, gte: transformToDate(query.fromDate, 'gte') } };
        if(query.toDate) whereOptions = { ...whereOptions, createdAt: { ...whereOptions.createdAt, lte: transformToDate(query.toDate, 'lte') } };
        if(query.status) whereOptions = { ...whereOptions, status: query.status };

        const [
            totalTransactions,
            pendingTransactions,
            cancelledTransactions,
            totalValueAgg,
            confirmedValueAgg,
            approvedTransactions,
            refundedTransactions,
            confirmedAgg,
            pendingAgg,
            cancelledAgg,
        ] = await Promise.all([
            this.prisma.sale.count({ where: whereOptions }),
            this.prisma.sale.count({ where: { ...whereOptions, status: 'pending' } }),
            this.prisma.sale.count({ where: { ...whereOptions, status: 'cancelled' } }),
            this.prisma.sale.aggregate({ where: whereOptions, _sum: { value: true } }),
            this.prisma.sale.aggregate({ where: { ...whereOptions, status: 'confirmed' }, _sum: { value: true } }),
            this.prisma.sale.count({ where: { ...whereOptions, status: 'confirmed' } }),
            this.prisma.sale.count({ where: { ...whereOptions, status: 'cancelled' } }),
            this.prisma.sale.aggregate({
                where: { ...whereOptions, status: 'confirmed' },
                _sum: { value: true, baseValue: true }
            }),
            this.prisma.sale.aggregate({
                where: { ...whereOptions, status: 'pending' },
                _sum: { value: true }
            }),
            this.prisma.sale.aggregate({
                where: { ...whereOptions, status: 'cancelled' },
                _sum: { value: true }
            }),
        ]);

        const totalApprovedValue = confirmedAgg._sum.value || 0;
        const totalBaseValue = confirmedAgg._sum.baseValue ?? confirmedAgg._sum.value ?? 0;
        const totalFees = totalApprovedValue - totalBaseValue;
        const totalNetValue = confirmedAgg._sum.baseValue || 0;
        const totalPendingValue = pendingAgg._sum.value || 0;
        const totalCancelledValue = cancelledAgg._sum.value || 0;

        return {
            totalTransactions,
            pendingTransactions,
            cancelledTransactions,
            totalSalesValue: totalValueAgg._sum.value || 0,
            confirmedSalesValue: confirmedValueAgg._sum.value || 0,
            approvedTransactions,
            refundedTransactions,
            totalApprovedValue,
            totalFees,
            totalNetValue,
            totalPendingValue,
            totalCancelledValue,
        };
    }

    async getDashboardStats(loggedUserId: string, query: GetDashboardStatsDto) {
        const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        let whereOptions = {}

        if(['admin', 'owner', 'support'].includes(user.userType)){
            if(query.establishmentId)whereOptions = { establishmentId: query.establishmentId };
        } else if(['sub_seller', 'co_seller'].includes(user.userType)){
            whereOptions = { userId: user.ownerId };
        } else {
            whereOptions = { userId: loggedUserId };
        }

        if(query.startDate || query.endDate){
            whereOptions['createdAt'] = {};
            if(query.startDate){
                whereOptions['createdAt']['gte'] = new Date(query.startDate);
            }
            if(query.endDate){
                whereOptions['createdAt']['lte'] = new Date(query.endDate);
            }
        }

        const [
            totalConfirmedSales,
            totalPendingSales,
            totalCancelledSales,
            totalDeniedSales,
            totalConfirmedRevenue,
            totalPendingRevenue
        ] = await Promise.all([
            this.prisma.sale.count({
                where: { ...whereOptions, status: 'confirmed' }
            }),
            this.prisma.sale.count({
                where: { ...whereOptions, status: 'pending' }
            }),
            this.prisma.sale.count({
                where: { ...whereOptions, status: 'cancelled' }
            }),
            this.prisma.sale.count({
                where: { ...whereOptions, status: 'denied' }
            }),
            this.prisma.sale.aggregate({
                where: { ...whereOptions, status: 'confirmed' },
                _sum: { value: true }
            }),
            this.prisma.sale.aggregate({
                where: { ...whereOptions, status: 'pending' },
                _sum: { value: true }
            })
        ]);
        
        return {
            totalConfirmedRevenue: totalConfirmedRevenue._sum.value || 0,
            totalPendingRevenue: totalPendingRevenue._sum.value || 0,
            totalConfirmedSales,
            totalPendingSales,
            totalCancelledSales,
            totalDeniedSales
        };
    }
}
