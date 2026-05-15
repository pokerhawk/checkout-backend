import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CancelSaleJob } from './cancel-sale.job';
import { ClientService } from 'src/client/client.service';

const jobs = [
  CancelSaleJob,
];

@Module({
  imports: [
    ScheduleModule.forRoot(),
  ],
  providers: [
    ...jobs,
    ClientService
  ],
})
export class JobsModule {}
