import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { AssignEstablishmentDto, CreateBankAccDto, CreateEstablishmentAndUserDto, CreateEstablishmentDto, GetEstablishmentsFilterDto, UpdateEstablishmentDto } from './dto/business.dto';
import { paginated, skipOption } from 'src/utils/pagination/pagination';
import { Prisma } from '@prisma/client';
import { calculateBankDigit, onlyNumbers } from 'src/utils/functions';
import * as bcrypt from 'bcrypt'
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { MarlimService } from 'src/services/marlim/marlim.service';

@Injectable()
export class BusinessService {
    constructor(
        private readonly prisma: ClientService,
        private readonly cnpjaService: CnpjaService,
        private readonly marlimService: MarlimService,
    ){}

    async createEstablishment(loggedUserId: string, body:CreateEstablishmentDto){
        // Validate CNPJ/CPF business
        await this.cnpjaService.getCnpjInfo(body.cpf_cnpj);
        const establishment = await this.prisma.establishment.findUnique({where: {ownerId: loggedUserId}});
        if(establishment) return {
            statusCode: HttpStatus.OK,
            message: "Estabelecimento já existe"
        }

        if(body.phone)body.phone = onlyNumbers(body.phone);
        if(body.personalPhone)body.personalPhone = onlyNumbers(body.personalPhone);
        if(body.cpf_cnpj)body.cpf_cnpj = onlyNumbers(body.cpf_cnpj);

        const newEstablishment = await this.prisma.establishment.create({
            data: {
                entityType: body.entityType,
                fullName_SocialReason: body.socialReason,
                cpf_cnpj: body.cpf_cnpj,
                email: body.email?? body.email,
                foundationDate: body.foundationDate?? body.foundationDate,
                estimatedRevenue: body.estimatedRevenue?? onlyNumbers(body.estimatedRevenue),
                observation: body.observation?? body.observation,
                personalPhone: body.personalPhone?? body.personalPhone,
                phone: body.phone?? body.phone,
                planIdentifier: body.planIdentifier?? body.planIdentifier,
                posQuantity: body.posQuantity?? body.posQuantity,
                proof: body.proof?? body.proof,
                ownerId: loggedUserId,
            }
        })

        await this.prisma.user.update({
            where: {id: loggedUserId},
            data: {establishmentId: newEstablishment.id}
        })

        return HttpStatus.OK;
    }

    async createEstablishmentAndUser(loggedUserId: string, body: CreateEstablishmentAndUserDto){
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!['admin', 'owner', 'support'].includes(userType))return HttpStatus.BAD_REQUEST;

        const user = await this.prisma.user.create({
            data: {
                name: body.name,
                email: body.email,
                password: bcrypt.hashSync(body.password, 10),
                ownerId: 'admin',
            }
        })

        const establishment = await this.prisma.establishment.create({
            data: {
                entityType: body.establishment.entityType,
                fullName_SocialReason: body.establishment.socialReason,
                cpf_cnpj: body.establishment.cpf_cnpj,
                email: body.establishment.email?? body.establishment.email,
                foundationDate: body.establishment.foundationDate?? body.establishment.foundationDate,
                estimatedRevenue: body.establishment.estimatedRevenue?? body.establishment.estimatedRevenue,
                observation: body.establishment.observation?? body.establishment.observation,
                personalPhone: body.establishment.personalPhone?? body.establishment.personalPhone,
                phone: body.establishment.phone?? body.establishment.phone,
                planIdentifier: body.establishment.planIdentifier?? body.establishment.planIdentifier,
                posQuantity: body.establishment.posQuantity?? body.establishment.posQuantity,
                proof: body.establishment.proof?? body.establishment.proof,
                ownerId: user.id,
            }
        })

        await this.prisma.user.update({
            where:{id: user.id},
            data: {establishmentId: establishment.id}
        })

        return HttpStatus.OK;
    }

    async updateEstablishment(loggedUserId: string, userId: string, body:UpdateEstablishmentDto){
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!['admin', 'owner', 'support'].includes(userType)){
            const establishment = await this.prisma.establishment.findUnique({where: {ownerId: loggedUserId}});
            const update = await this.prisma.establishment.update({
                where: {ownerId: userId},
                data: {
                    entityType: body.entityType? body.entityType: establishment.entityType,
                    fullName_SocialReason: body.socialReason? body.socialReason: establishment.fullName_SocialReason,
                    cpf_cnpj: body.cpf_cnpj? body.cpf_cnpj: establishment.cpf_cnpj,
                    email: body.email? body.email: establishment.email,
                    foundationDate: body.foundationDate? body.foundationDate: establishment.foundationDate,
                    estimatedRevenue: body.estimatedRevenue? body.estimatedRevenue: establishment.estimatedRevenue,
                    observation: body.observation? body.observation: establishment.observation,
                    personalPhone: body.personalPhone? body.personalPhone: establishment.personalPhone,
                    phone: body.phone? body.phone: establishment.phone,
                    planIdentifier: body.planIdentifier? body.planIdentifier: establishment.planIdentifier,
                    posQuantity: body.posQuantity? body.posQuantity: establishment.posQuantity,
                    proof: body.proof? body.proof: establishment.proof,
                    active: body.active? body.active: establishment.active,
                }
            });
            if(!update)return HttpStatus.BAD_REQUEST;
            return HttpStatus.OK;
        }

        const establishment = await this.prisma.establishment.findUnique({where: {ownerId: userId}});
        const update = await this.prisma.establishment.update({
            where: {ownerId: userId},
            data: {
                entityType: body.entityType? body.entityType: establishment.entityType,
                fullName_SocialReason: body.socialReason? body.socialReason: establishment.fullName_SocialReason,
                cpf_cnpj: body.cpf_cnpj? body.cpf_cnpj: establishment.cpf_cnpj,
                email: body.email? body.email: establishment.email,
                foundationDate: body.foundationDate? body.foundationDate: establishment.foundationDate,
                estimatedRevenue: body.estimatedRevenue? body.estimatedRevenue: establishment.estimatedRevenue,
                observation: body.observation? body.observation: establishment.observation,
                personalPhone: body.personalPhone? body.personalPhone: establishment.personalPhone,
                phone: body.phone? body.phone: establishment.phone,
                planIdentifier: body.planIdentifier? body.planIdentifier: establishment.planIdentifier,
                posQuantity: body.posQuantity? body.posQuantity: establishment.posQuantity,
                proof: body.proof? body.proof: establishment.proof,
                active: body.active? body.active: establishment.active,
            }
        });

        if(!update)return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async assignUserToEstablishment(body: AssignEstablishmentDto){
        const update = await this.prisma.user.update({
            where: { id: body.userId },
            data: { establishmentId: body.estId }
        })

        if(!update) return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async getEstablishments(loggedUserId: string, query: GetEstablishmentsFilterDto){
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!['admin', 'owner', 'support'].includes(userType))return HttpStatus.UNAUTHORIZED;

        const whereOptions: Prisma.EstablishmentWhereInput = {};
        if(query.social_reason) whereOptions.fullName_SocialReason = {
            contains: query.social_reason,
            mode: 'insensitive'
        }
        if(query.cpf_cnpj) whereOptions.cpf_cnpj = {
            contains: query.cpf_cnpj,
            mode: 'insensitive'
        }
        if(query.active) whereOptions.active = query.active;
        const [establishments, establishmentsCount] = await this.prisma.$transaction([
            this.prisma.establishment.findMany({
                orderBy: {
                    createdAt: 'desc'
                },
                where: whereOptions,
                take: query.rows,
                skip: skipOption(query.rows, query.page),
            }),
            this.prisma.establishment.count({where: whereOptions}),
        ]);

        return paginated(establishments, establishmentsCount, query.page, query.rows);
    }

    async getEstablishmentById(loggedUserId: string, userId?: string, estId?: string){
        if(estId){
            const establishment = await this.prisma.establishment.findUnique({where: {id: estId}});
            return establishment;
        }
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(['admin', 'owner', 'support'].includes(userType) && userId){
            const establishment = await this.prisma.establishment.findUnique({where: {ownerId: userId}});
            return establishment;
        }

        const establishment = await this.prisma.establishment.findUnique({where: {id: loggedUserId}});
        return establishment;
    }

    async info(loggedUserId: string){
        const user = await this.prisma.user.findUnique({where:{id: loggedUserId}});
        if(['sub_seller', 'co_seller'].includes(user.userType))loggedUserId = user.ownerId;
        const establishment = await this.prisma.establishment.findUnique({
            where: {ownerId: loggedUserId},
        })

        return establishment;
    }

    async updateEstablishmentActiveStatus(loggedUserId: string, estId: string, active: boolean) {
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!['admin', 'owner', 'support'].includes(userType)) return HttpStatus.UNAUTHORIZED;

        const update = await this.prisma.establishment.update({
            where: {id: estId},
            data: {active}
        })

        if(!update) return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async createBankAccount(loggedUserId: string, body:CreateBankAccDto){
        const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        const bankAccounts = await this.prisma.bankAccount.findMany({where: {establishmentId: user.establishmentId}});

        for(let i in bankAccounts){
            const account = bankAccounts[i];
            if(account.bank === body.bank && account.agency === body.agency && account.number === body.number){
                return {
                    statusCode: HttpStatus.BAD_REQUEST,
                    message: "Conta já existe"
                }
            }
        }

        await this.prisma.bankAccount.create({
            data: {
                name: body.name,
                type: body.type,
                document: onlyNumbers(body.document),
                bank: body.bank,
                bankDigit: calculateBankDigit(body.bank),
                agency: body.agency,
                agencyDigit: body.agencyDigit? body.agencyDigit: "0",
                number: body.number,
                establishmentId: user.establishmentId,
                pixType: body.pixType?? body.pixType,
                pixKey: body.pixKey?? body.pixKey
            }
        })

        return HttpStatus.OK;
    }

    async updateBankAccount(loggedUserId: string, body: any){
        let { userType, establishmentId } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(['owner', 'admin', 'support'].includes(userType) && body.userId)establishmentId = body.establishmentId;
        const bankAccount = await this.prisma.bankAccount.findUnique({where: {establishmentId}});
        await this.prisma.bankAccount.update({
            where: {establishmentId},
            data: {
                name: body.name? body.name: bankAccount.name,
                type: body.type? body.type: bankAccount.type,
                document: body.document? body.document: bankAccount.document,
                bank: body.bank? body.bank: bankAccount.bank,
                bankDigit: body.bankDigit? body.bankDigit: bankAccount.bankDigit,
                agency: body.agency? body.agency: bankAccount.agency,
                agencyDigit: body.agencyDigit? body.agencyDigit: bankAccount.agencyDigit,
                number: body.number? body.number: bankAccount.number,
                pixType: body.pixType? body.pixType: bankAccount.pixType,
                pixKey: body.pixKey? body.pixKey: bankAccount.pixKey
            }
        })
        return HttpStatus.OK;
    }

    async getBankAccounts(loggedUserId: string, userId: string){
        let user = await this.prisma.user.findUnique({where: {id: loggedUserId}, include: {Establishment: true}});
        if(['owner', 'admin', 'support'].includes(user.userType) && userId){
            user = await this.prisma.user.findUnique({where: {id: userId}, include: {Establishment: true}});
            const bankAccount = await this.prisma.bankAccount.findUnique({where: {establishmentId: user.Establishment.id}});
            return bankAccount;
        }
        if(!user.Establishment.id) return HttpStatus.BAD_REQUEST;

        const bankAccount = await this.prisma.bankAccount.findUnique({where: {establishmentId: user.Establishment.id}});
        return bankAccount;
    }
}

