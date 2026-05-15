import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AbandonmentService } from './abandonment.service';
import { ApiKeyAuthGuard } from '../auth/guards/apikey-auth.guard';
import { AbandonmentDto } from './dto/abandonment.dto';

@UseGuards(ApiKeyAuthGuard)
@Controller('abandonments')
export class AbandonmentController {
    constructor(
        private readonly productService: AbandonmentService
    ){}

    @Post()
    create(
        @Body() body: AbandonmentDto
    ){
        return this.productService.handleAbandonment(body);
    }
}
