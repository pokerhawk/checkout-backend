import { Injectable, Logger, MessageEvent } from '@nestjs/common';
import { Observable, fromEvent, map } from 'rxjs';
import { EventEmitter } from 'events';

interface EmitDataI {
  acquirer: 'marlim' | 'squala';
  saleStatus: string; // TODO: Enum this
  transactionStatus?: string;
}

@Injectable()
export class SseEventsService {
  private readonly logger = new Logger(SseEventsService.name);
  private readonly emitter = new EventEmitter();

  subscribe(channel: string): Observable<MessageEvent> {
    this.logger.log(`New subscriber on channel "${channel}"`);
    return fromEvent(this.emitter, channel).pipe(
      map((data: any) => ({data: JSON.stringify(data)})),
    );
  }

  emit(channel: string, data: EmitDataI): void {
    this.logger.log(`SSE message emitted: ${JSON.stringify(data)}`);
    const emitted = this.emitter.emit(channel, { data });
    this.logger.log(`Emit success? ${emitted}`);
  }
}
