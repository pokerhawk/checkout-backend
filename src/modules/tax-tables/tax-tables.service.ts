import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { AssignTableDto, CreateTaxTableDto, UpdateTaxTableDto } from './dto/tax-table.dto';
import { paginated, skipOption } from 'src/utils/pagination/pagination';
import { Prisma, TaxTable } from '@prisma/client';
import { percentStringToNumber, toPercentString } from 'src/utils/functions';

@Injectable()
export class TaxTableService {
  constructor(
    private readonly prisma: ClientService,
  ){}

  async create(loggedUserId: string, body: CreateTaxTableDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(!['admin', 'owner'].includes(userType))return HttpStatus.UNAUTHORIZED;

    const taxTable = await this.prisma.taxTable.create({
      data: {
        name: body.name,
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
        baseTableId: body.baseTableId?? body.baseTableId,
      }
    });

    if(!taxTable)return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK;
  }

  async update(loggedUserId: string, body: UpdateTaxTableDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(!['admin', 'owner'].includes(userType))return HttpStatus.UNAUTHORIZED;

    const taxTable = await this.prisma.taxTable.findUnique({where: {id: body.tableId}});
    const update = await this.prisma.taxTable.update({
      where: {id: body.tableId},
      data: {
        name: body.name? body.name: taxTable.name,
        acquirer: body.acquirer? body.acquirer: taxTable.acquirer,
        mastercard: body.mastercard? body.mastercard: taxTable.mastercard,
        visa: body.visa? body.visa: taxTable.visa,
        dinersClub: body.dinersClub? body.dinersClub: taxTable.dinersClub,
        cabal: body.cabal? body.cabal: taxTable.cabal,
        jcb: body.jcb? body.jcb: taxTable.jcb,
        discover: body.discover? body.discover: taxTable.discover,
        banescard: body.banescard? body.banescard: taxTable.banescard,
        aura: body.aura? body.aura: taxTable.aura,
        americanExpress: body.americanExpress? body.americanExpress: taxTable.americanExpress,
        elo: body.elo? body.elo: taxTable.elo,
        hiperCard: body.hiperCard? body.hiperCard: taxTable.hiperCard,
        hiper: body.hiper? body.hiper: taxTable.hiper,
        baseTableId: body.baseTableId? body.baseTableId: taxTable.baseTableId,
      }
    });

    if(!update)return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK;
  }

  async assignTableToUser(loggedUserId: string, body: AssignTableDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(!['admin', 'owner'].includes(userType))return HttpStatus.UNAUTHORIZED;

    const tableExists = await this.prisma.taxTable.findUnique({where: {id: body.tableId}});
    if(!tableExists)return HttpStatus.BAD_REQUEST;
    const establishment = await this.prisma.establishment.findUnique({where: {ownerId: body.userId}});

    const update = await this.prisma.establishment.update({
      where: {id: establishment.id},
      data: {taxTableId: body.tableId}
    })

    if(!update)return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK;
  }

  async list(rows: number, page: number, acquirer?: string, baseOnly?: boolean, search?: string){
    const where: Prisma.TaxTableWhereInput = {
      ...(baseOnly ? { baseTableId: null } : {}),
      ...(acquirer ? { acquirer } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    };
    const [tables, tablesCount] = await this.prisma.$transaction([
      this.prisma.taxTable.findMany({
        where,
        take: rows,
        skip: skipOption(rows, page),
      }),
      this.prisma.taxTable.count({
        where,
      })
    ])

    return paginated(tables, tablesCount, page, rows);
  }

  async getUserTaxTable(loggedUserId: string, userId: string){
    let user = await this.prisma.user.findUnique({where: {id: loggedUserId}, include: {Establishment: true}});

    if(['admin', 'owner', 'support'].includes(user.userType) && userId){
      user = await this.prisma.user.findUnique({where: {id: userId}, include: {Establishment: true}});
      if(!user.Establishment.taxTableId)return HttpStatus.BAD_REQUEST;
      const table = await this.prisma.taxTable.findUnique({where: {id: user.Establishment.taxTableId}});
      return table;
    }

    if(!user.Establishment.taxTableId)return HttpStatus.BAD_REQUEST;

    const table = await this.prisma.taxTable.findUnique({where: {id: user.Establishment.taxTableId}});
    if(!table)return HttpStatus.BAD_REQUEST;

    return table;
  }

  async getTaxTableById(tableId: string){
    const table = await this.prisma.taxTable.findUnique({where: {id: tableId}});
    if(!table)return HttpStatus.BAD_REQUEST;
    return table;
  }

  async getSellerTable(loggedUserId: string){
    const seller = await this.prisma.user.findUnique({where: {id: loggedUserId}, include: {Establishment: true}});
    if(!seller.Establishment.taxTableId)return HttpStatus.BAD_REQUEST;

    const taxTable = await this.prisma.taxTable.findUnique({where: {id: seller.Establishment.taxTableId}});
    const baseTable = await this.prisma.taxTable.findUnique({where: {id: taxTable.baseTableId}});
    const cbkTable = await this.prisma.taxTable.findFirst({where: {isChargeBackTable: true, acquirer: baseTable.acquirer}});

    const brands = [
      "mastercard", "visa", "dinersClub", "cabal", "jcb", "discover",
      "banescard", "aura", "americanExpress", "elo", "hiperCard", "hiper"
    ];

    const summed: Partial<TaxTable> = {
      name: `Tabelas somadas: ${taxTable.name} e ${baseTable.name}`,
      acquirer: baseTable.acquirer,
      baseTableId: baseTable.id,
    };

    if(seller.Establishment.cbkGuarantee){
      for(const brand of brands){
        summed[brand] = taxTable[brand].map((value: string, index: number) => {
          const sum = percentStringToNumber(value) + percentStringToNumber(baseTable[brand][index]) + percentStringToNumber(cbkTable[brand][index]);
          return toPercentString(sum);
        });
      }
    } else {
      for(const brand of brands){
        summed[brand] = taxTable[brand].map((value: string, index: number) => {
          const sum = percentStringToNumber(value) + percentStringToNumber(baseTable[brand][index]);
          return toPercentString(sum);
        });
      }
    }

    return summed;
  }

  async simulateTax(loggedUserId: string, price: string, userId?: string){
    const loggedUser = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(!loggedUser) throw new BadRequestException('Usuário autenticado não encontrado');

    let targetUserId = loggedUserId;
    if(['admin', 'owner', 'support'].includes(loggedUser.userType)){
      if(!userId) throw new BadRequestException('Selecione o cliente para realizar a simulação');
      targetUserId = userId;
    }

    const user = await this.prisma.user.findUnique({where: {id: targetUserId}, include: {Establishment: true}});
    if(!user?.Establishment) throw new BadRequestException('Estabelecimento não encontrado para o usuário selecionado');
    if(!user.Establishment.taxTableId) throw new BadRequestException('Tabela de taxas não associada ao estabelecimento selecionado');

    const taxTable = await this.prisma.taxTable.findUnique({where: {id: user.Establishment.taxTableId}});
    if(!taxTable) throw new BadRequestException('Tabela de taxas não encontrada');
    if(!taxTable.baseTableId) throw new BadRequestException('Tabela base não associada à tabela de taxas');

    const baseTable = await this.prisma.taxTable.findUnique({where: {id: taxTable.baseTableId}});
    if(!baseTable) throw new BadRequestException('Tabela base não encontrada');

    const summed: Partial<TaxTable> = {};
    const brands = [
      "mastercard", "visa", "dinersClub", "cabal", "jcb", "discover",
      "banescard", "aura", "americanExpress", "elo", "hiperCard", "hiper"
    ];

    for(const brand of brands){
      summed[brand] = taxTable[brand].map((value: string, index: number) => {
        const taxTablePercentPlusBaseTablePercent = percentStringToNumber(value) + percentStringToNumber(baseTable[brand][index]);
        const sum = Number(price) + ((Number(price) * taxTablePercentPlusBaseTablePercent) / 100);
        return sum;
      });
    };

    return summed;
  }
}
