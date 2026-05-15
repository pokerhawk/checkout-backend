import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";

export enum SaleStatus {
    confirmed = 'confirmed',
    pending = 'pending',
    denied = 'denied'
}

export class UpdateSaleDto {
    @IsString()
    saleId: string;

    @IsEnum(SaleStatus)
    status: SaleStatus;
}

export class GetDashboardStatsDto {
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsString()
    establishmentId?: string;
}

export class RefundSaleDto {
    @IsString()
    saleId: string;
}
