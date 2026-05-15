import { IsDateString, IsNumber, IsOptional, IsString, IsEnum } from "class-validator";
import { ChargebackOwnerEnum, TaxPayerEnum } from "@prisma/client";

export class CreateLinkDto {
    @IsString()
    name: string;

    @IsString()
    value: string;

    @IsOptional()
    @IsNumber()
    installmentsAmount: number;

    @IsOptional()
    @IsString()
    establishmentId: string;

    @IsOptional()
    @IsDateString()
    expirationDate: string;

    @IsOptional()
    @IsEnum(ChargebackOwnerEnum)
    chargebackOwner: ChargebackOwnerEnum;

    @IsOptional()
    @IsEnum(TaxPayerEnum)
    taxPayer: TaxPayerEnum;
}

