import { Type } from "class-transformer";
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { AcquirerEnum, BankAccTypeEnum } from "@prisma/client";

export class GetSellerFiltersDto {
  @Type(() => Number)
  @IsNumber()
  rows: number;

  @Type(() => Number)
  @IsNumber()
  page: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;
}

export class GetUsersFiltersDto {
  @Type(() => Number)
  @IsNumber()
  rows: number;

  @Type(() => Number)
  @IsNumber()
  page: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  businessId?: string;
}

export class UpdateAcquirerDto {
  @IsString()
  id: string;

  @IsEnum(AcquirerEnum)
  acquirer: AcquirerEnum;
}

