import { IsArray, IsNumber, IsString } from "class-validator";

export class CreateWalletDto {
    @IsArray()
    @IsString()
    acquirer: string;
}

export class UpdateBalanceDto {
    @IsString()
    sellerId: string;

    @IsString()
    acquirer: string;

    @IsNumber()
    value: number
}
