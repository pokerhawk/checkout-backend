import { Optional } from "@nestjs/common";
import { IsDateString, IsArray, IsBoolean, IsEmail, IsEnum, IsNumber, IsNumberString, IsObject, IsOptional, IsString, IsUrl, Length, MaxLength } from "class-validator";
import { ChargebackOwnerEnum } from "@prisma/client";

export enum CardBrandEnum {
    VISA = 'visa',
    MASTERCARD = 'mastercard',
    AMEX = 'amex',
    ELO = 'elo',
    HIPERCARD = 'hipercard'
}

export enum SubSellerStatusEnum {
    active = 'active',
    inactive = 'inactive',
    pending = 'pending',
    refused = 'refused'
}

export class GetSubSellersQueryDto {
    @IsOptional()
    @IsString()
    sub_seller_id?: string; 

    @IsOptional()
    @IsEnum(SubSellerStatusEnum)
    status?: SubSellerStatusEnum;
    
    @IsOptional()
    @IsDateString()
    date_created?: string;

    @IsOptional()
    @IsDateString()
    date_updated?: string;

    @IsOptional()
    @IsNumber()
    count?: number;
    
    @IsOptional()
    @IsNumber()
    page?: number;
}

export class InstallmentsDto {
    @IsNumber()
    net_value: number; 

    @IsEnum(CardBrandEnum)
    card_brand: CardBrandEnum;

    @IsBoolean()
    pt_br: boolean;

    @IsEnum(ChargebackOwnerEnum)
    chargeback_owner: ChargebackOwnerEnum;
}

class PhoneDto {
    @IsOptional()
    @IsString()
    ddd?: string;

    @IsString()
    country_code: string;

    @IsOptional()
    @IsNumberString()
    area_code?: string;

    @IsNumberString()
    number: string;
}

class AddressDto {
    @Length(2, 2)
    country: string; // formato ISO 3166-1 alpha-2 (BR, US, etc)

    @Length(2, 2)
    state: string;

    @MaxLength(50)
    city: string;

    @MaxLength(45)
    neighborhood: string;

    @MaxLength(54)
    street: string;

    @MaxLength(5)
    number: string;

    @IsOptional()
    @MaxLength(9)
    zip_code?: string;

    @IsOptional()
    @MaxLength(9)
    zipcode?: string;

    @IsOptional()
    @MaxLength(14)
    complement?: string;

    @IsOptional()
    @MaxLength(14)
    complementary?: string;
}

class CustomerDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    document_number: string;

    @IsObject()
    phone: PhoneDto;

    @IsObject()
    address: AddressDto;
}

interface MetadataI {
    customer_registration_date?: string;
    customer_first_transaction_date?: string;
    customer_last_transaction_date?: string;
    customer_paid_proposals?: number;
    sub_seller_social_name: string;
    sub_seller_document?: string;
    sub_seller_cnae?: string;
    sub_seller_segment?: string;
    sub_seller_app_name?: string;
    sub_seller_date_created?: string;
    sub_seller_country_operation?: string;
    sub_seller_state_operation?: string;
}

interface LegsI {
    origination: string;
    destination: string;
    departure: {
        date: string;
        time: string;
    };
    carrier_code?: string;
}

interface LineItensI {
    unit_price: number;
    quantity: number;
    product_sku: string;
    product_name: string;
    passenger: {
        name: string;
        email: string;
        status: string;
        type: string;
        document_number: string;
        country: string;
        phone: {
            country_code: string;
            area_code: string;
            number: string;
        }
    }
}

interface PartnerI {
    name: string;
    document: string;
    birthdate: string;
    email: string;
    phone_number: PhoneDto;
    address: AddressDto;
}

interface BankAccountI {
    bank: string;
    agency: string;
    agency_digit: string;
    account_number: string;
    account_digit: string;
    type: 'checking' | 'savings';
    pix: {
        type: 'cpf' | 'cnpj' | 'email' | 'phone';
        key: string;
    }
}

interface TravelInformationI {
    actual_final_destination: string;
    complete_route: string;
    departure: {
        date: string;
        time: string;
    };
    journey_type: string;
    number_of_passengers: number;
    passengers: Record<string, string>[];
    legs: LegsI[];
    line_itens: LineItensI[];
}

interface SplitI {
    sub_seller_id?: string;
    amount: number; // valor que sub_seller vai receber em centavos
}

export enum TransactionStatus {
    PAID = 'paid',
    REVIEW = 'review',
    REJECTED = 'rejected',
    REFUSED = 'refused',
    REFUNDED = 'refunded',
    CHARGEBACK = 'chargeback',
    FAILED = 'failed'
}

export enum AcquirerStatusCode {
    APPROVED = '0000',
    REJECTED = '1000',
    INVALID_CARD_DATA = '1011',
    CARD_WITHOUT_FUND = '1016',
    GENERIC_ERROR = '5000'
}

export type CompanyType = "SA" | "LTDA" | "MEI" | "ME"| "EPP" | "EIRELI" | "ASSOCIACOES_ENTIDADES" | "DEMAIS_PORTES";

export class TransactionDto {
    @IsOptional()
    @IsNumber()
    amount?: number; // Valor da transação se as taxas forem por nossa conta (Taxas descontadas desse valor)

    @IsNumberString()
    installments: string;

    @IsString()
    item_id: string; // Id da transação no nosso sistema

    @MaxLength(13)
    soft_descriptor: string; // Descrição na fatura do cliente

    @IsOptional()
    @IsString()
    sub_seller_id?: string;

    @IsOptional()
    @IsArray()
    split?: SplitI[];

    @IsOptional()
    @IsString()
    card_holder_name?: string;

    @IsOptional()
    @IsString()
    card_number?: string;

    @IsOptional()
    @IsString()
    card_expiration_date?: string;

    @IsOptional()
    @IsString()
    card_cvv?: string;

    @IsOptional()
    @IsString()
    card_hash?: string;

    @IsOptional()
    @IsString()
    card_id?: string;

    @IsObject()
    customer: CustomerDto;

    @IsOptional()
    @IsObject()
    metadata?: MetadataI;

    @IsObject()
    travel_information: TravelInformationI;

    @IsUrl()
    webhook_url: string;

    @IsOptional()
    @IsString()
    webhook_auth_token?: string;

    @IsOptional()
    @IsNumber()
    net_value?: number; // Valor da transação se as taxas forem para o cliente (Valor a receber)

    @IsOptional()
    @IsString()
    dfp_id?: string;

    @IsOptional()
    @IsString()
    external_sub_seller_id?: string;

    @IsOptional()
    @IsString()
    external_sub_seller_document_number?: string; // CNPJ do nosso cliente para podermos identificar de qual cliente é a transação

    @IsOptional()
    @IsEnum(TransactionStatus)
    simulate_status?: TransactionStatus;

    @IsOptional()
    @IsEnum(AcquirerStatusCode)
    simulate_refused_code?: AcquirerStatusCode;

    @IsOptional()
    @IsEnum(ChargebackOwnerEnum)
    chargeback_owner?: ChargebackOwnerEnum;
}

export class GetTransactionsDto {
    @IsOptional()
    @IsString()
    transactionId?: string;

    @IsOptional()
    @IsEnum(TransactionStatus)
    status?: TransactionStatus;

    @IsOptional()
    @IsString()
    date_created?: string; // Possível filtrar intervalo de datas com >, >=, < e <= | Passar em unixTimeStamp

    @IsOptional()
    @IsString()
    date_updated?: string;

    @IsOptional()
    @IsString()
    item_id?: string;

    @IsOptional()
    @IsString()
    count?: number;

    @IsOptional()
    @IsString()
    page?: number;
}

export class CreditCardDto {
    @IsString()
    card_holder_name: string;

    @IsString()
    card_number: string;

    @IsString()
    card_expiration_date: string;

    @IsString()
    card_cvv: string;
}

export class SubSellerDto {
    @IsOptional()
    @IsString()
    business_name?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    social_name?: string;

    @IsString()
    document: string;

    @IsString()
    email: string;

    @IsOptional()
    @IsString()
    birthdate?: string;

    @Optional()
    @IsString()
    foundation_date?: string; // YYYY-MM-DD

    @IsOptional()
    @IsBoolean()
    automatic_anticipation_enabled?: boolean; //Default true

    @IsNumber()
    annual_revenue: number;

    @Optional()
    @IsString()
    website?: string;

    @IsString()
    // Only digits Ex.: 3454
    cnae_code: string;

    @IsString()
    // Only digits Ex.: 3454
    legal_nature_code: string;

    @IsString()
    company_type: CompanyType;

    @IsObject()
    phone_number: PhoneDto;

    @IsOptional()
    @IsObject()
    main_address?: AddressDto;

    @IsOptional()
    @IsObject()
    address?: AddressDto;

    @IsOptional()
    @IsObject()
    managing_partner?: PartnerI;

    @IsObject()
    bank_account: BankAccountI;

    @IsOptional()
    @IsString()
    webhook_url?: string; // Endpoint para receber informações da marlim sobre o sub_seller, talvez possa ser utilizado para mandar email pro sub_seller de suas vendas e afins
    
    @IsOptional()   
    @IsString()
    webhook_auth_token?: string;
}

export class UpdateSubSellerDto {
    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsBoolean()
    automatic_anticipation_enabled?: boolean;

    @IsOptional()
    @IsNumber()
    annual_revenue: number;

    @IsOptional()
    @IsString()
    website?: string;

    @IsOptional()
    @IsObject()
    phone_number?: PhoneDto;

    @IsOptional()
    @IsObject()
    main_address?: AddressDto;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    simulate_status?: string;
}

