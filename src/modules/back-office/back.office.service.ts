import { BadRequestException, HttpStatus, Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { TwoFactorAuthService } from '../auth/two-factor-auth.service';
import { loginProps } from '../auth/auth.service';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import * as bcrypt from 'bcrypt'
import { MarlimService } from 'src/services/marlim/marlim.service';
import { CreateAccountDto } from '../auth/dto/register.dto';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { buildCreateMarlimSubSellerPayload } from 'src/utils/handlePayload/user/handler';
import { CnpjaDto } from 'src/services/cnpja/dto/cnpja.dto';
import { SubSellerStatusEnum, UpdateSubSellerDto } from '../../services/marlim/dto/marlim.dto';
import { BackOfficeTaxTableDto } from '../tax-tables/dto/tax-table.dto';

@Injectable()
export class BackOfficeService {
    private readonly logger = new Logger(BackOfficeService.name);
    constructor(
        private readonly prisma: ClientService,
        private readonly twoFactorService: TwoFactorAuthService,
        private readonly marlimService: MarlimService,
        private readonly cnpjaService: CnpjaService,
    ){}

    async registerAccount(body: CreateAccountDto){
        return await this.prisma.user.create({
            data: {
                name: body.name,
                email: body.email,
                password: bcrypt.hashSync(body.password, 10),
                userType: body.userType,
                ownerId: "admin",
            }
        })
    }

    async registerOwnerAccount(payload: any){
        const account = await this.prisma.user.create({
            data: {
                userType: payload.userType,
                name: payload.name,
                email: payload.email,
                password: bcrypt.hashSync(payload.password, 10),
                ownerId: "admin",
            }
        })
        const est = await this.prisma.establishment.create({
            data: {
                entityType: 'PJ',
                fullName_SocialReason: payload.establishment.socialReason,
                cpf_cnpj: payload.establishment.cnpj,
                phone: payload.establishment.phone,
                estimatedRevenue: payload.establishment.estimatedRevenue?? payload.establishment.estimatedRevenue,
                observation: payload.establishment.observation?? payload.establishment.observation,
                personalPhone: payload.establishment.personalPhone?? payload.establishment.personalPhone,
                planIdentifier: payload.establishment.planIdentifier?? payload.establishment.planIdentifier,
                posQuantity: payload.establishment.posQuantity?? payload.establishment.posQuantity,
                proof: payload.establishment.proof?? payload.establishment.proof,
                ownerId: account.id,
            }
        })

        await this.prisma.user.update({
            where: {id: account.id},
            data: {establishmentId: est.id}
        })

        return HttpStatus.OK;
    }

    async updateUserAccountAccess(loggedAccount: string, body: UpdateUserAccessDto){
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedAccount}})

        if(userType != 'admin'){
            throw new UnauthorizedException("No account permission");
        }

        return await this.prisma.user.update({
            where:{id: body.userId},
            data:{
                userType: body.userType
            }
        })
    }

    async updateUserAccountPassword(email: string, password: string, code?: string){
        if(code){
            const user = await this.prisma.user.findUnique({where: {email}});
            if(user.mfaSecret != code)return HttpStatus.BAD_REQUEST;
        }
        const passwordHash = bcrypt.hashSync(password, 10);
        await this.prisma.user.update({
            where: {email},
            data: {password: passwordHash}
        })

        return {
            statusCode: HttpStatus.OK,
            message: 'Senha atualizada'
        }
    }

    async manualGenerate2FA(userId: string){
        const user = await this.prisma.user.findFirst({where:{id: userId}});
        if(user.mfaEnabled)
        return;

        const qrcode = await this.twoFactorService.generateTwoFactorAuthSecret(user.email);

        return {qrcode};
    }

    async manualVerify2FA(body: loginProps){
        const user = await this.prisma.user.findUnique({where:{email: body.email}})
        const isCodeValid = await this.twoFactorService.verifyTwoFaCode(body.code, user);
        return isCodeValid;
    }

    async manualGenerate2FaCode(email: string){
        return await this.twoFactorService.generate2FaCode(email);
    }

    async getCnpjaInfo(cnpj: string){
        const response = await this.cnpjaService.getCnpjInfo(cnpj);
        return response;
    }

    async marlimSubSeller(body: any){ // body.userId(est owner) e body.entity
        const owner = await this.prisma.user.findUnique({
            where: {id: body.userId},
            include: {
                Establishment: {include: {BankAccount: true, Address: true}},
                Address: true
            }
        });

        let cnpja: Partial<CnpjaDto> = {
            company: {
                nature: {
                    id: 2275,
                    text: "Empresa Binacional"
                },
                size: {
                    id: 2275,
                    text: "Empresa Binacional",
                    acronym: "MEI"
                }
            },
            mainActivity: {
                id: 8599604,
                text: "Treinamento em desenvolvimento profissional e gerencial",
            }
        };

        if(body.node === 'prod')cnpja = await this.cnpjaService.getCnpjInfo(owner.Establishment.cpf_cnpj);
        const hasMarlimSubSeller = await this.prisma.externalAccounts.findUnique({
            where: { establishmentId: owner.Establishment.id, type: 'marlim' }
        });
        const payload = buildCreateMarlimSubSellerPayload(
            owner, 
            owner.Address, 
            owner.Establishment, 
            owner.Establishment.BankAccount, 
            owner.Establishment.Address, 
            cnpja,
            body.entity
        );
        console.log(payload);

        // Create Sub Seller if don't have
        if(!hasMarlimSubSeller){
            const subSeller = await this.marlimService.createSubSeller(payload);
            console.log("Marlim subSeller:");
            console.log(subSeller);

            if(!subSeller.sub_seller_id)throw new BadRequestException("Failed at marlim subSeller creation");

            await this.prisma.externalAccounts.create({
                data: {
                    type: 'marlim',
                    externalId: subSeller.sub_seller_id,
                    status: subSeller.status,
                    establishmentId: owner.Establishment.id
                }
            })

            return HttpStatus.OK;
        }

        return {
            status: HttpStatus.BAD_REQUEST,
            message: "Sub Seller ja existe"
        }
    }

    async getMarlimSubSeller(sub_seller_id?: string, status?: SubSellerStatusEnum, date_created?: string, date_updated?: string, count?: number, page?: number){
        if(!page)page = 1;
        if(!count)count = 10;
        return await this.marlimService.getSubSeller({sub_seller_id, status, date_created, date_updated, count, page});
    }

    async updateMarlimSubSellerInfo(body: {establishmentId: string} & UpdateSubSellerDto){
        const { establishmentId, ...payload } = body;
        if(!establishmentId)return HttpStatus.BAD_REQUEST;

        const externalAccount = await this.prisma.externalAccounts.findUnique({where: {establishmentId: body.establishmentId}});
        const updateSubSeller = await this.marlimService.updateSubSeller(externalAccount.externalId, payload);

        this.logger.log("Updating Marlim Sub Seller Informations:");
        this.logger.log(updateSubSeller);
        return HttpStatus.OK;
    }

    async createOrUpdateChargeBackTable(body: BackOfficeTaxTableDto){
        const tableExist = await this.prisma.taxTable.findUnique({where: {id: body.tableId}});
        if(!tableExist){
            await this.prisma.taxTable.create({
                data: {
                name: `ChargeBack ${body.acquirer}`,
                acquirer: body.acquirer,
                mastercard: body.mastercard,
                visa: body.visa,
                dinersClub: body.dinersClub,
                cabal: body.cabal,
                jcb: body.jcb,
                discover: body.discover,
                banescard: body.banescard,
                aura: body.aura,
                americanExpress: body.americanExpress,
                elo: body.elo,
                hiperCard: body.hiperCard,
                hiper: body.hiper,
                isChargeBackTable: true,
                }
            });
            return HttpStatus.OK;
        }
        await this.prisma.taxTable.update({
            where: {id: body.tableId},
            data: {
            acquirer: body.acquirer? body.acquirer: tableExist.acquirer,
            mastercard: body.mastercard? body.mastercard: tableExist.mastercard,
            visa: body.visa? body.visa: tableExist.visa,
            dinersClub: body.dinersClub? body.dinersClub: tableExist.dinersClub,
            cabal: body.cabal? body.cabal: tableExist.cabal,
            jcb: body.jcb? body.jcb: tableExist.jcb,
            discover: body.discover? body.discover: tableExist.discover,
            banescard: body.banescard? body.banescard: tableExist.banescard,
            aura: body.aura? body.aura: tableExist.aura,
            americanExpress: body.americanExpress? body.americanExpress: tableExist.americanExpress,
            elo: body.elo? body.elo: tableExist.elo,
            hiperCard: body.hiperCard? body.hiperCard: tableExist.hiperCard,
            hiper: body.hiper? body.hiper: tableExist.hiper,
            }
        });
        return HttpStatus.OK;
    }
}
