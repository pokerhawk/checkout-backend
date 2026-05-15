import { Module } from "@nestjs/common";
import { WebhookService } from "./webhook.service";
import { WebhookController } from "./webhook.controller";
import { ClientModule } from "src/client/client.module";
import { SseEventsService } from "../sse-event/sse-event.service";

@Module({
  imports: [ClientModule],
  controllers: [WebhookController],
  providers: [WebhookService, SseEventsService],
  exports: [WebhookService]
})

export class WebhookModule {}
