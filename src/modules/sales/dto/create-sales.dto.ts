import { IsArray, IsBoolean, IsEnum, IsNumber, IsObject, IsOptional, IsString } from "class-validator";
import { PaymentMethodEnum } from "@prisma/client";
import { AcquirerStatusCode, TransactionStatus } from "src/services/marlim/dto/marlim.dto";

class ClientAddressDto {
    @IsString()
    city: string;

    @IsString()
    complement: string;

    @IsString()
    neighborhood: string; 

    @IsString()
    number: string;

    @IsString()
    state: string;

    @IsString()
    street: string;

    @IsString()
    uf: string;

    @IsString()
    zipCode: string;
}

export class ClientCreditCardDto {
    @IsString()
    cardDocument: string;

    @IsString()
    cardHolder: string;

    @IsString()
    cardNumber: string;

    @IsString()
    cvv: string;

    @IsString()
    expiryMonth: string;

    @IsString()
    expiryYear: string;

    @IsNumber()
    installments: number;
}

export class CreateSaleClientDto {
    @IsString()
    name: string;

    @IsString()
    phone: string;

    @IsString()
    document: string;

    @IsString()
    email: string;

    @IsString()
    codeArea: string;

    @IsObject()
    address: ClientAddressDto;

    @IsOptional()
    @IsObject()
    creditCard: ClientCreditCardDto;
}

export class TravelDataDto {
    @IsString()
    departureDate: string;

    @IsString()
    returnDate: string;

    @IsString()
    departureTime: string;

    @IsString()
    returnTime: string;

    @IsString()
    originAirport: string;

    @IsString()
    destinationAirport: string;

    @IsString()
    departureAirline: string;

    @IsString()
    returnAirline: string;

    @IsBoolean()
    isRoundTrip: boolean;

    @IsArray()
    passengers: Record<string, string>[];
}

export class CreateSalesDto {
    @IsString()
    linkId: string;

    @IsString()
    sellerId: string;

    @IsNumber()
    salePrice: number;

    @IsBoolean()
    recipient: boolean;

    @IsOptional()
    @IsString()
    recipientName: string;

    @IsOptional()
    @IsString()
    recipientDocument: string;

    @IsOptional()
    @IsString()
    recipientEmail: string;

    @IsOptional()
    @IsString()
    recipientPhone: string;

    @IsString()
    ipAddress: string;

    @IsEnum(PaymentMethodEnum)
    paymentMethod: PaymentMethodEnum;

    @IsObject()
    client: CreateSaleClientDto;

    @IsString()
    @IsOptional()
    simulate_status?: TransactionStatus;

    @IsString()
    @IsOptional()
    simulate_refused_code?: AcquirerStatusCode;

    @IsObject()
    travelData: TravelDataDto;
}

