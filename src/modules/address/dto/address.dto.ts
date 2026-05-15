import { IsOptional, IsString } from "class-validator";

export class CreateAddressDto {
    @IsOptional()
    @IsString()
    ddd?: string

    @IsOptional()
    @IsString()
    phone?: string

    @IsString()
    zipcode: string

    @IsString()
    uf: string

    @IsString()
    city: string

    @IsString()
    address: string

    @IsString()
    neighborhood: string
    
    @IsString()
    number: string

    @IsOptional()
    @IsString()
    complement?: string
}

export class UpdateAddressDto {
    @IsOptional()
    @IsString()
    userId?: string;

    @IsOptional()
    @IsString()
    ddd?: string

    @IsOptional()
    @IsString()
    phone?: string

    @IsOptional()
    @IsString()
    zipcode?: string

    @IsOptional()
    @IsString()
    state?: string

    @IsOptional()
    @IsString()
    city?: string

    @IsOptional()
    @IsString()
    address?: string

    @IsOptional()
    @IsString()
    neighborhood?: string

    @IsOptional()   
    @IsString()
    number?: string

    @IsOptional()
    @IsString()
    complement?: string
}
