import { Module } from "@nestjs/common";
import { ClientModule } from "src/client/client.module";
import { AddressController } from "./address.controller";
import { AddressService } from "./address.service";

@Module({
  imports: [ClientModule],
  controllers: [AddressController],
  providers: [AddressService],
  exports: [AddressService]
})

export class AddressModule {}
