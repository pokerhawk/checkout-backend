import { Record } from "@prisma/client/runtime/library";
import { IsNumber, IsObject, IsString } from "class-validator";
import { TravelDataDto } from "src/modules/sales/dto/create-sales.dto";

class UserDataDto {
    @IsString()
    name: string;

    @IsString()
    document: string;

    @IsString()
    email: string;

    @IsString()
    phone: string;

    @IsString()
    codeArea: string;

    @IsString()
    zipcode: string;
}

class AddressDataDto {
    @IsString()
    city: string;

    @IsString()
    street: string;

    @IsString()
    number: string;

    @IsString()
    complement: string;

    @IsString()
    neighborhood: string;

    @IsString()
    uf: string;

    @IsString()
    zipCode: string;
}

class LinkDto {
    @IsString()
    id: string;

    @IsNumber()
    price: number;

    @IsNumber()
    tax: number;

    @IsObject()
    affiliation: Record<string, any>;

    @IsObject()
    split: Record<string, any>;

    @IsObject()
    installments: Record<string, any>;

    @IsString()
    status: string;

    @IsString()
    createdAt: string;

    @IsString()
    updatedAt: string;

    @IsString()
    deletedAt: string | null;

    @IsString()
    userId: string;
}

export class AbandonmentDto {
    @IsString()
    message: string;

    @IsObject()
    link: LinkDto;

    @IsObject()
    userData: UserDataDto;

    @IsObject()
    addressData: AddressDataDto;

    @IsObject()
    travelData: TravelDataDto;
}
