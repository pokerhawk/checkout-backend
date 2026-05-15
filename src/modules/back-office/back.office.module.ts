import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { BackOfficeService } from './back.office.service';
import { BackOfficeController } from './back.office.controller';
import { TwoFactorAuthService } from '../auth/two-factor-auth.service';
import { MarlimService } from 'src/services/marlim/marlim.service';
import { TaxTableService } from '../tax-tables/tax-tables.service';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';

@Module({
  imports: [ClientModule],
  controllers: [BackOfficeController],
  providers: [BackOfficeService, TwoFactorAuthService, MarlimService, TaxTableService, CnpjaService],
  exports: [BackOfficeService]
})

export class BackOfficeModule {}
