import { Controller, Sse, MessageEvent, Get, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SseEventsService } from './sse-event.service';

@Controller('events')
export class SseEventsController {
  private readonly logger = new Logger(SseEventsController.name);
  constructor(private readonly sseEventService: SseEventsService) {}

  @Sse('stream')
  sseStream(): Observable<MessageEvent> {
    this.logger.log('SSE connection established')
    return this.sseEventService.subscribe('updates'); 
  }

  // Test endpoint to trigger event
  @Get('trigger')
  triggerEvent(): string {
    this.sseEventService.emit('updates', { acquirer: 'marlim', saleStatus: 'confirmed' });
    return 'Event triggered';
  }
}
