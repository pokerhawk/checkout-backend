import { IsOptional, IsString, IsInt, Min, IsDateString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class GetLinksFiltersDto {
    @Type(() => Number)
    @IsNumber()
    page: number;

    @Type(() => Number)
    @IsNumber()
    rows: number;

    @IsOptional()
    @IsDateString()
    date?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    establishmentId?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    price?: number;
}
