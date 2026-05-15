import { Module } from '@nestjs/common';
import { SseEventsController } from './sse-event.controller';
import { SseEventsService } from './sse-event.service';

@Module({
  controllers: [SseEventsController],
  providers: [SseEventsService],
  exports: [SseEventsService]
})
export class SseEventsModule {}
