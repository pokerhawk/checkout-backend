import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';
import { CnpjaService } from 'src/services/cnpja/cnpja.api.service';
import { MarlimService } from 'src/services/marlim/marlim.service';

@Module({
  imports: [ClientModule],
  controllers: [LinksController],
  providers: [LinksService, CnpjaService, MarlimService],
  exports: [LinksService]
})
export class LinksModule {}
