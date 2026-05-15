import { Body, Controller, Get, Param, Post, Query, Request, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AdminService } from "./admin.service";
import { UpdateEstablishmentActiveDto, UpdateEstablishmentCbkDto } from "./dto/admin.dto";
import { UpdateSubSellerDto } from "src/services/marlim/dto/marlim.dto";
import { BackOfficeTaxTableDto } from "../tax-tables/dto/tax-table.dto";

@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
  ){}

  @Post('updateActiveStatus')
  updateUserActiveStatus(
    @Request() req: any,
    @Body() body: UpdateEstablishmentActiveDto
  ){
    return this.adminService.updateEstablishmentActiveStatus(req.user.id, body);
  }

  @Get('sellersList')
  sellersList(
    @Request() req: any,
  ){
    return this.adminService.sellersList(req.user.id);
  }

  @Get('setBaseTableId')
  setBaseTableId(
    @Request() req: any,
    @Param('tableId') tableId: string,
    @Param('baseTableId') baseTableId: string,
  ){
    return this.adminService.setBaseTableId(req.user.id, tableId, baseTableId);
  }

  @Post('updateMarlimSubSellerInfo')
  updateMarlimSubSellerInfo(
    @Request() req: any,
    @Body() body: {establishmentId: string} & UpdateSubSellerDto,
  ){
    return this.adminService.updateMarlimSubSellerInfo(req.user.id, body);
  }

  @Post('createOrUpdateChargeBackTable')
  createOrUpdateChargeBackTable(
    @Request() req: any,
    @Body() body: BackOfficeTaxTableDto,
  ){
    return this.adminService.createOrUpdateChargeBackTable(req.user.id, body);
  }

  @Post('updateEstablishmentCbk')
  updateEstablishmentCbk(
    @Request() req: any,
    @Body() body: UpdateEstablishmentCbkDto,
  ){
    return this.adminService.updateEstablishmentCbk(req.user.id, body);
  }

}
