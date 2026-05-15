import { Module } from '@nestjs/common';
import { ClientModule } from 'src/client/client.module';
import { AbandonmentService } from './abandonment.service';
import { AbandonmentController } from './abandonment.controller';

@Module({
  imports: [ClientModule],
  controllers: [AbandonmentController],
  providers: [AbandonmentService],
  exports: [AbandonmentService]
})
export class AbandonmentModule {}
