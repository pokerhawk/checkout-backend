import { Module } from "@nestjs/common";
import { ClientModule } from "src/client/client.module";
import { WalletService } from "./wallet.service";
import { WalletController } from "./wallet.controller";

@Module({
    imports: [ClientModule],
    controllers: [WalletController],
    providers: [WalletService],
    exports: [WalletService],
})
export class WalletModule {}