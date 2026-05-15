import { IsDateString, IsOptional, IsString } from 'class-validator';

export class GetSalesStatsDto {
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @IsOptional()
    @IsDateString()
    toDate?: string;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    establishmentId?: string;
}
