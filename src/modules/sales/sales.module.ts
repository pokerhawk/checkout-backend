import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { MarlimService } from 'src/services/marlim/marlim.service';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { TransactionService } from '../transaction/transaction.service';

@Module({
  imports: [ClientModule],
  controllers: [SalesController],
  providers: [SalesService, TransactionService, MarlimService, CnpjaService, TransactionService, MarlimService],
  exports: [SalesService]
})
export class SalesModule {}
