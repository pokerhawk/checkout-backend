import { Optional } from "@nestjs/common";
import { Type } from "class-transformer";
import { IsBoolean, IsEnum, IsNumber, IsObject, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { BankAccTypeEnum, EntityTypeEnum, PixEnum } from "@prisma/client";

export class CreateEstablishmentDto {
    @IsEnum(EntityTypeEnum)
    entityType: EntityTypeEnum;

    @IsString()
    socialReason: string;

    // @IsString()
    // fantasyName: string;

    // @IsString()
    // email: string;

    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    foundationDate?: string;

    @IsString()
    cpf_cnpj: string;

    @IsString()
    personalPhone: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    proof?: string;

    @IsOptional()
    @IsString()
    posQuantity?: string;

    @IsOptional()
    @IsString()
    planIdentifier?: string;

    @IsOptional()
    @IsString()
    estimatedRevenue?: string;

    @IsOptional()
    @IsString()
    observation?: string;
}

export class CreateEstablishmentAndUserDto {
    @IsOptional()
    @IsString()
    name: string;

    @IsString()
    email: string;

    @IsString()
    @MinLength(4)
    @MaxLength(20)
    @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'Password is too weak'
    })
    password: string;

    @IsOptional()
    @IsString()
    userType: string;

    @IsObject()
    establishment: CreateEstablishmentDto;
}

export class UpdateEstablishmentDto {
    @IsOptional()
    @IsEnum(EntityTypeEnum)
    entityType?: EntityTypeEnum;

    @IsOptional()
    @IsString()
    socialReason?: string;

    @IsOptional()
    @IsString()
    cpf_cnpj?: string;

    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    foundationDate?: string;

    @IsOptional()
    @IsString()
    estimatedRevenue?: string;

    @IsOptional()
    @IsString()
    observation?: string;

    @IsOptional()
    @IsString()
    personalPhone?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    planIdentifier?: string;

    @IsOptional()
    @IsString()
    posQuantity?: string;

    @IsOptional()
    @IsString()
    proof?: string;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}

export class AssignEstablishmentDto {
    @IsString()
    userId: string;

    @IsString()
    estId: string;
}

export class GetEstablishmentsFilterDto {
  @Type(() => Number)
  @IsNumber()
  rows: number;

  @Type(() => Number)
  @IsNumber()
  page: number;

  @IsOptional()
  @IsString()
  social_reason?: string;

  @IsOptional()
  @IsString()
  cpf_cnpj?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateEstStatusDto {
    @IsBoolean()
    active: boolean;
}

export class CreateBankAccDto {
    @IsString()
    name: string;

    @IsEnum(BankAccTypeEnum)
    type: BankAccTypeEnum;

    @IsString()
    document: string;

    @IsString()
    bank: string;

    @IsString()
    agency: string;

    @IsOptional()
    @IsString()
    agencyDigit?: string;

    @IsString()
    number: string;

    @Optional()
    @IsEnum(PixEnum)
    pixType?: PixEnum;

    @Optional()
    @IsString()
    pixKey?: string;
}

