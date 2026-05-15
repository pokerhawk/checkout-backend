import { Body, Controller, Post } from "@nestjs/common";
import { WebhookService } from "./webhook.service";
import { IsPublic } from "src/shared/decorators/is-public.decorator";

@IsPublic()
@Controller('webhook')
export class WebhookController {
    constructor(
        private readonly webhookService: WebhookService
    ){}

    @Post('marlim')
    marlimEvent(
        @Body() payload: any,
    ){
        return this.webhookService.marlimEvent(payload);
    }

    @Post('marlimSubSeller')
    marlimSubSellerEvent(
        @Body() payload: any,
    ){
        return this.webhookService.marlimSubSellerEvent(payload);
    }
}
