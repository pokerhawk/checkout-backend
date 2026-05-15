import { BadRequestException, HttpStatus, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { GetLinksFiltersDto } from './dto/get-links-filters.dto';
import { paginated, skipOption } from 'src/utils/pagination/pagination';
import { Prisma } from '@prisma/client';
import { convertUTCtoSaoPauloTime } from 'src/utils/functions';
import { buildCreateMarlimSubSellerPayload } from 'src/utils/handlePayload/user/handler';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { MarlimService } from 'src/services/marlim/marlim.service';

@Injectable()
export class LinksService {
  constructor(
    private readonly prisma: ClientService,
    private readonly cnpjaService: CnpjaService,
    private readonly marlimService: MarlimService,
  ){}

  // TODO: remover
  // installmentsCalc(price: number, rate: number, period: number){
  //     if(period ===  1)
  //         return price/100;

  //     const percentRate = rate/100;
  //     const divisor = 1 - ((1 + percentRate) ** (-period));

  //     return (((price/100) * percentRate) / divisor).toFixed(2);
  // }

  installmentsFormula = (price: number, period: number) =>{ // TODO: remover
    let rate = 1;
    if(period ===  1)return (price/100).toFixed(2);
    switch(period){
      case 2:
        rate = 6.145839
        break;
      case 3:
        rate = 7.342204
        break;
      case 4:
        rate = 8.506948
        break;
      case 5:
        rate = 9.697232
        break;
      case 6:
        rate = 10.913926
        break;
      case 7:
        rate = 12.917796
        break;
      case 8:
        rate = 14.207400
        break;
      case 9:
        rate = 15.526803
        break;
      case 10:
        rate = 16.877047
        break;
      case 11:
        rate = 18.259220
        break;
      case 12:
        rate = 19.674483
        break;
    }
    const percentRate = rate/100;
    const divisor = 1 - ((1 + percentRate) ** (-period));
    return (((price/100) * percentRate) / divisor).toFixed(2);
  }

  async create(loggedUserId:string, body: CreateLinkDto){
    const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    const isUser: boolean = ['admin', 'owner', 'support'].includes(user.userType)? false: true;
    if(!user.establishmentId && isUser) throw new BadRequestException('Nenhum estabelecimento vinculado ao usuário');
    
    const establishment = await this.prisma.establishment.findUnique({where: {id: isUser? user.establishmentId: body.establishmentId}});
    if(!establishment) throw new BadRequestException('Estabelecimento não encontrado');
    if(!establishment.active) throw new BadRequestException('Estabelecimento Inativo. Peça para um administrador ativar o estabelecimento');
    
    const owner = await this.prisma.user.findUnique({
      where: {id: establishment.ownerId},
      include: {
        Establishment: {include: {BankAccount: true, Address: true}},
        Address: true
      }
    })
    if(!establishment.taxTableId) throw new BadRequestException('Nenhuma tabela de taxas associada ao estabelecimento. Peça para um administrador associar uma tabela de taxas ao estabelecimento');

    const dateToISO = body.expirationDate? new Date(body.expirationDate).toISOString(): undefined;
    const plus7Days = new Date(new Date().setDate(new Date().getDate() + 7));
    let subSellerStatus: string | undefined;

    // Check info needed for payload
    if(!user.document || !user.birthdate || !user.phone)throw new BadRequestException("Informações faltando no perfil do usuário");
    if(
      !establishment.email ||
      !establishment.foundationDate ||
      !establishment.estimatedRevenue ||
      !establishment.phone ||
      !establishment.proof ||
      !establishment.taxTableId
    )throw new BadRequestException("Informações faltando no perfil do estabelecimento");
    
    // Create Marlim SubSeller
    const hasMarlimSubSeller = await this.prisma.externalAccounts.findUnique({
      where: { establishmentId: establishment.id, type: 'marlim' }
    });

    if(
      !hasMarlimSubSeller &&
      owner.acquirer == 'marlin' &&
      owner.Establishment &&
      owner.Establishment.BankAccount &&
      owner.Establishment.Address &&
      owner.Address
    ){
      const cnpja = await this.cnpjaService.getCnpjInfo(establishment.cpf_cnpj);
      const payload = buildCreateMarlimSubSellerPayload(
        owner, 
        owner.Address, 
        owner.Establishment, 
        owner.Establishment.BankAccount, 
        owner.Establishment.Address, 
        cnpja,
        establishment.entityType
      );
      
      if(!hasMarlimSubSeller){
        const createSubSeller = await this.marlimService.createSubSeller(payload);
        if(!createSubSeller.sub_seller_id)throw new BadRequestException("Marlim: Algo deu errado na criação do subSeller");
        subSellerStatus = 'subSeller account created';
        await this.prisma.externalAccounts.create({
          data: {
            type: 'marlim',
            externalId: createSubSeller.sub_seller_id,
            status: createSubSeller.status,
            establishmentId: establishment.id
          }
        })

        const hasBalance = await this.prisma.balance.findFirst({where: {userId: loggedUserId}});
        if(!hasBalance){
          await this.prisma.balance.create({
            data: {
              totalAvailable: 0,
              totalBlocked: 0,
              establishmentId: establishment.id,
              userId: establishment.ownerId
            }
          })
        }
      }

      return HttpStatus.OK;
    }


    const createLink = await this.prisma.link.create({
        data: {
            name: body.name,
            price: Number(body.value),
            establishmentId: establishment.id,
            installments: body.installmentsAmount?? body.installmentsAmount,
            creatorId: loggedUserId,
            expirationDate: body.expirationDate? dateToISO: plus7Days,
            chargebackOwner: body.chargebackOwner?? body.chargebackOwner,
            taxPayer: body.taxPayer?? body.taxPayer
        }
    })

    if(!createLink)throw new InternalServerErrorException("Criação do link falhou");
    return {
        statusCode: HttpStatus.OK,
        linkId: createLink.id,
        subSellerStatus
    };
  }

  async getById(linkId: string){
    return await this.prisma.link.findUnique({where: {id: linkId}});
  }

  async getLinkInfo(linkId: string){
    const link = await this.prisma.link.findUnique({
      where: {id: linkId},
      include: {Establishment: {include: {Address: true}}}
    });
    const user = await this.prisma.user.findUnique({where: {id: link.creatorId}});
    const now = new Date();
    let isExpired = false;
    // if(link.expirationDate < now)throw new HttpException("Link expired!", HttpStatus.BAD_REQUEST);
    if(link.expirationDate < now)isExpired = true;

    return {
      id: link.id,
      isExpired,
      name: link.name,
      price: link.price,
      status: link.status,
      creatorId: link.creatorId,
      ownerId: link.Establishment.ownerId,
      installments: link.installments,
      deletedAt: link.deletedAt,
      User: {
        name: user.name,
        email: user.email,
        acquirer: user.acquirer,
        chargebackOwner: link.chargebackOwner,
        taxPayer: link.taxPayer,
        Establishment: {
          fullName_SocialReason: link.Establishment.fullName_SocialReason,
          cpf_cnpj: link.Establishment.cpf_cnpj,
          phone: link.Establishment.phone,
          personalPhone: link.Establishment.personalPhone,
          Address: link.Establishment.Address,
        }
      }
    }
  }

  async getAll(loggedUserId: string, query: GetLinksFiltersDto){
    const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    let whereOptions: Prisma.LinkWhereInput = {};
    if (['admin', 'owner', 'support'].includes(user.userType)){
      if(query.establishmentId) whereOptions.establishmentId = query.establishmentId;
    } else {
      whereOptions = { establishmentId: user.establishmentId };
    }
    
    if(query.date){
      const startOfDay = new Date(`${query.date}T00:00:00`);
      const endOfDay = new Date(`${query.date}T23:59:59`);
      whereOptions.createdAt = {
        gte: startOfDay,
        lte: endOfDay
      };
    }
    
    if(query.name) whereOptions.name = {contains: query.name, mode: 'insensitive'};
    if(query.price) whereOptions.price = query.price;

    const [links, linksCount] = await this.prisma.$transaction([
      this.prisma.link.findMany({
        where: whereOptions,
        take: query.rows,
        skip: skipOption(query.rows, query.page),
        orderBy:{
          createdAt: 'desc',
        }
      }),
      this.prisma.link.count({where: whereOptions})
    ])

    for(let i in links){
      links[i].createdAt = convertUTCtoSaoPauloTime(links[i].createdAt);
      links[i].updatedAt = convertUTCtoSaoPauloTime(links[i].updatedAt);
      links[i].expirationDate = convertUTCtoSaoPauloTime(links[i].expirationDate);
    }

    return paginated(links, linksCount, query.page, query.rows)
  }
}

