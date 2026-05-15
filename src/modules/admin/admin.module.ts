import { Module } from "@nestjs/common";
import { ClientModule } from "src/client/client.module";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { MarlimService } from "src/services/marlim/marlim.service";

@Module({
  imports: [ClientModule],
  controllers: [AdminController],
  providers: [AdminService, MarlimService],
  exports: [AdminService]
})

export class AdminModule {}
