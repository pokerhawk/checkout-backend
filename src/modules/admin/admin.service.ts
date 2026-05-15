import { BadRequestException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { UpdateEstablishmentActiveDto, UpdateEstablishmentCbkDto } from './dto/admin.dto';
import { MarlimService } from 'src/services/marlim/marlim.service';
import { UpdateSubSellerDto } from 'src/services/marlim/dto/marlim.dto';
import { BackOfficeTaxTableDto } from '../tax-tables/dto/tax-table.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  constructor(
    private readonly prisma: ClientService,
    private readonly marlimService: MarlimService,
  ) {}

  async updateEstablishmentActiveStatus(loggedUserId: string, body: UpdateEstablishmentActiveDto) {
    const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(user.userType != 'admin')return HttpStatus.UNAUTHORIZED;

    const update = await this.prisma.establishment.update({
      where: {id: body.establishmentId},
      data: {active: body.active}
    });

    if(!update)return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK;
  }

  async sellersList(loggedUserId: string){
    const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(user.userType != 'admin')return HttpStatus.BAD_REQUEST;

    const sellers = await this.prisma.user.findMany({
      where: {ownerId: user.id},
      include: {
        Establishment: true,
      }
    })

    return sellers;
  }

  async setBaseTableId(loggedUserId: string, tableId: string, baseTableId: string){
    const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(!['admin', 'owner'].includes(user.userType))return HttpStatus.BAD_REQUEST;

    const update = await this.prisma.taxTable.update({
      where: {id: tableId},
      data: {baseTableId}
    })

    if(!update) return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK;
  }

  async updateMarlimSubSellerInfo(loggedUserId: string, body: {establishmentId: string} & UpdateSubSellerDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    const { establishmentId, ...payload } = body;
    if(userType != 'admin')return HttpStatus.BAD_REQUEST;
    if(!establishmentId)return HttpStatus.BAD_REQUEST;

    const externalAccount = await this.prisma.externalAccounts.findUnique({where: {establishmentId: body.establishmentId}});
    const updateSubSeller = await this.marlimService.updateSubSeller(externalAccount.externalId, payload);

    this.logger.log("Updating Marlim Sub Seller Informations:");
    this.logger.log(updateSubSeller);
    return HttpStatus.OK;
  }

  async createOrUpdateChargeBackTable(loggedUserId: string, body: BackOfficeTaxTableDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(userType != 'admin')throw new BadRequestException("Unauthorized");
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
      where: {id: body.tableId, isChargeBackTable: true},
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

  async updateEstablishmentCbk(loggedUserId: string, body: UpdateEstablishmentCbkDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(userType != 'admin')throw new BadRequestException("Unauthorized");
    await this.prisma.establishment.update({
      where: {id: body.establishmentId},
      data: {
        cbkFixed: body.cbkFixed?? body.cbkFixed,
        cbkGuarantee: body.cbkGuarantee?? body.cbkGuarantee
      }
    })
  }
}
