import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { BusinessService } from './business.service';
import { BusinessController } from './business.controller';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { MarlimService } from 'src/services/marlim/marlim.service';

@Module({
  imports: [ClientModule],
  controllers: [BusinessController],
  providers: [BusinessService, CnpjaService, MarlimService],
  exports: [BusinessService]
})
export class BusinessModule {}
