import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { TaxTableService } from './tax-tables.service';
import { TaxTableController } from './tax-tables.controller';

@Module({
  imports: [ClientModule],
  controllers: [TaxTableController],
  providers: [TaxTableService],
  exports: [TaxTableService]
})
export class TaxTableModule {}
