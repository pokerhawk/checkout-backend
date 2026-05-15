import { Module } from "@nestjs/common";
import { ClientModule } from "src/client/client.module";
import { CheckoutController } from "./checkout.controller";
import { CheckoutService } from "./checkout.service";
import { MarlimService } from "src/services/marlim/marlim.service";

@Module({
  imports: [ClientModule],
  controllers: [CheckoutController],
  providers: [CheckoutService, MarlimService],
  exports: [CheckoutService]
})

export class CheckoutModule {}
