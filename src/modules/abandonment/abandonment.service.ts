import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { AbandonmentDto } from './dto/abandonment.dto';

@Injectable()
export class AbandonmentService {
    private readonly logger = new Logger(AbandonmentService.name);
    constructor(
        private readonly prisma: ClientService,
    ){}

    async handleAbandonment(body: AbandonmentDto){
        if(!body.userData.name || !body.userData.email || !body.link || !body.link.id || !body.link.userId){
            this.logger.log("Not enough information for abandonment");
            return;
        }

        const abandonment = await this.prisma.abandonment.create({
            data: {
                clientName: body.userData.name,
                clientEmail: body.userData.email,
                clientData: body.userData? JSON.stringify(body.userData): null,
                clientAddress: body.addressData? JSON.stringify(body.addressData):null,
                linkId: body.link.id,
                sellerId: body.link.userId
            }
        })

        if(!abandonment)return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }
}
