import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { ClientService } from 'src/client/client.service';

@Injectable()
export class CancelSaleJob {
  private readonly logger = new Logger(CancelSaleJob.name);
  constructor(
    private readonly prisma: ClientService,
  ) {}

  //        h   m    s     ms 
  @Interval(4 * 60 * 60 * 1000) // Executa a cada 4 horas
  async execute() {
    const fourHoursAgo = new Date(new Date().getTime() - 4 * 60 * 60 * 1000);
    const sales = await this.prisma.sale.updateMany({
      where: {
        createdAt: {
          lt: fourHoursAgo
        },
        status: 'pending',
      },
      data: {
        status: 'cancelled',
        statusMessage: "Cancelado pelo cronJob"
      }
    });

    if(!sales){
      this.logger.log("Vendas não canceladas, algo deu errado no cronJob");
    } else {
      sales.count === 0? this.logger.log("Nenhuma venda para cancelar"): this.logger.log(`${sales.count} vendas canceladas com sucesso`);
    }
  }
}
