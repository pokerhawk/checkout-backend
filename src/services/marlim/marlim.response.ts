import { AcquirerStatusCode, TransactionStatus } from "./dto/marlim.dto";

type Error = {
    type: string,
    message?: string
}

export type ErrorResponseProps = {
    statusCode: number;
    errors: Error[]
}

type BrazilianCurrencyProps = {
    amount: number;
    
    amount_currency: string;

    installment_value: number;

    installment_value_currency: string;

    interest_rate: string;
}

type Installment = {
    installment: string;

    amount: number;
    
    installment_value: number;
    
    interest_rate: number;
    
    pt_br?:  BrazilianCurrencyProps
}

export type GetInstallmentsResponseProps = Installment[]

type TransactionProps = {
    status: TransactionStatus;

    amount: number;

    net_value?: number;

    authorized_amount: number;

    paid_amount: number;

    refunded_amount: number;

    installments: string;

    nsu: string | null;

    authorization_code: string | null;

    transaction_id: string;

    date_created: string;

    date_updated: string;

    card_holder_name: string;

    card_brand: string;

    card_first_digits: string;

    card_last_digits: string;

    card_id: string | null;

    acquirer_status_code: AcquirerStatusCode | null;

    acquiser_status_message: string | null;

    item_id: string;

    payment_method: string;
}

export type CreateTransactionResponseProps = | { success: true; data: TransactionProps } | { success: false; error: ErrorResponseProps };

export type GetTransactionsResponseProps = {
    total: number;

    page: number;

    offset: number;

    transactions: TransactionProps[]
}

export type RefundTransactionResponseProps = {
    status: 'refunded';

    nsu: string;

    date_created: string;

    date_updated: string;

    authorized_amount: number;

    paid_amount: number;

    refunded_amount: number;

    installments: string;

    transaction_id: string;

    item_id: string;

    card_holder_name: string;

    card_brand: string;

    card_first_digits: string;

    card_last_digits: string;

    acquirer_status_code: AcquirerStatusCode;

    acquiser_status_message: string;
}

export type GetPublicKeyResponseProps = {
    publicKey: string;

    publicKeyId: string;
}

