import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { MarlimEventPayloadDto } from './dto/marlim-event.dto';
import { SseEventsService } from '../sse-event/sse-event.service';
import { marlimAcquirerStatusCodeToMessage } from 'src/utils/handlePayload/sales/handler';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  constructor(
    private readonly prisma: ClientService,
    private readonly sseEvent: SseEventsService,
  ) {}

  async marlimEvent(payload: MarlimEventPayloadDto){
    this.logger.log("Marlim webhook event:");
    this.logger.log(payload);
    // Filter Fake transactions from dev
    const originalTransaction = await this.prisma.transaction.findUnique({where: {externalId: payload.transaction_id}});
    this.logger.log(`Original Transaction: ${originalTransaction}`);
    if(!originalTransaction)return HttpStatus.OK;

    // const platformUser = await this.prisma.user.findFirst({where: {userType: 'owner'}, include: {Establishment: true}}); // checkout Pay
    // const user = await this.prisma.user.findUnique({where: {id: originalTransaction.userId}, include: {Establishment: true}});
    // const [userBalance, platformBalance, userTransaction, platformTransaction] = await this.prisma.$transaction([
    //     this.prisma.balance.findUnique({where: {establishmentId: user.Establishment.id}}),
    //     this.prisma.balance.findUnique({where: {establishmentId: user.Establishment.id}}),
    //     this.prisma.transaction.findFirst({where: {saleId: originalTransaction.saleId, userId: originalTransaction.userId}}),
    //     this.prisma.transaction.findFirst({where: {saleId: originalTransaction.saleId, userId: platformUser.id}}),
    // ]);

    // const [transactions, sale, updateUserBalance, updatePlatformBalance] = await this.prisma.$transaction([
    const [transactions, sale] = await this.prisma.$transaction([
      this.prisma.transaction.updateMany({
        where: {saleId: originalTransaction.saleId},
        data: {status: payload.current_status? payload.current_status: payload.status}
      }),
      this.prisma.sale.update({
        where: {id: originalTransaction.saleId},
        data: {
          statusMessage: marlimAcquirerStatusCodeToMessage(payload.acquirer_status_code) ?? payload.acquirer_status_code,
          status: ['refunded', 'chargeback'].includes(payload.current_status)? 'cancelled':
            ['refused', 'failed', 'rejected'].includes(payload.current_status)? 'denied':
            ['review'].includes(payload.current_status)? 'pending':
            payload.current_status === 'paid'? 'confirmed':
            'pending'
        }
      }),
    ])

    // this.prisma.balance.update({
    //   where: {establishmentId: user.Establishment.id},
    //   data: {
    //     totalBlocked: Number(userBalance.totalBlocked) - userTransaction.value,
    //     totalAvailable: Number(userBalance.totalAvailable) + userTransaction.value
    //   }
    // }),
    // this.prisma.balance.update({
    //   where: {establishmentId: platformUser.Establishment.id},
    //   data: {
    //     totalBlocked: Number(platformBalance.totalBlocked) - platformTransaction.value,
    //     totalAvailable: Number(platformBalance.totalAvailable) + platformTransaction.value
    //   }
    // })

    // this.logger.log("transaction, userBalance, platformBalance");
    // this.logger.log(transactions, updateUserBalance, updatePlatformBalance);

    this.logger.log("transactions");
    this.logger.log(transactions);

    if(sale.status === 'confirmed' || payload.current_status === 'paid'){
      const link = await this.prisma.link.findUnique({where: {id: payload.item_id}});

      if (link){
        await this.prisma.link.update({
          where: {id: payload.item_id},
          data: {status: 'paid'}
        })
      }
    }

    this.sseEvent.emit('updates', {
      acquirer: 'marlim',
      saleStatus: sale.status,
      transactionStatus: payload.current_status,
    })
    
    return HttpStatus.OK;
  }

  async marlimSubSellerEvent(payload: any){
    console.log(payload);
    await this.prisma.externalAccounts.update({
      where: { externalId: payload.sub_seller_id },
      data: { status: payload.status, payload }
    })

    return HttpStatus.OK;
  }
}
