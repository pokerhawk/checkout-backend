import { HttpStatus, Injectable } from '@nestjs/common';
import axios from 'axios';
import { GetSubSellersQueryDto, CreditCardDto, GetTransactionsDto, InstallmentsDto, SubSellerDto, TransactionDto, UpdateSubSellerDto } from './dto/marlim.dto';
import * as R from './marlim.response';
import * as crypto from 'crypto';

@Injectable()
export class MarlimService {
    private api = axios.create({
        baseURL: process.env.MARLIN_API_URL,
        headers: {
            "Content-Type": "application/json",
            "api_key": `${process.env.MARLIN_API_KEY}`
        }
    })

    constructor() {}

    async getInstallments(query: InstallmentsDto): Promise<R.GetInstallmentsResponseProps> {
        try {
            const response = await this.api.get('/installments', { params: query });    
            return response.data;
        } catch (error) {
            return {
                statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                ...error.response?.data
            }
        }
    }

    async createTransaction(body: TransactionDto): Promise<R.CreateTransactionResponseProps> {
        try {
            const response = await this.api.post('/transactions', body);
            return { success: true, data: response.data };
        } catch (error: any) {
            console.log(error.response.data.errors)
            return {
                success: false,
                error: {
                    statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                    errors: error.response.data.errors[0]
                }
            }
        }
    }

    async createSubSeller(body: SubSellerDto) {
        try {
            const response = await this.api.post('/sub_sellers', body);
            return response.data;
        } catch (error: any) {
            console.log(error.response.data)
            return {
                success: false,
                error: {
                    statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                    errors: error.response?.data?.errors[0]
                }
            }
        }
    }

    async updateSubSeller(sub_seller_id: string, body: UpdateSubSellerDto){
        try {
            const response = await this.api.put(`/sub_sellers/${sub_seller_id}`, body);
            return response.data;
        } catch (error: any) {
            console.log(error.response.data)
            return {
                success: false,
                error: {
                    statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                    errors: error.response?.data?.errors[0]
                }
            }
        }
    }

    async getSubSeller(params: GetSubSellersQueryDto){
        try {
            const response = await this.api.get('/sub_sellers/', { params: params });
            return response.data;
        } catch (error: any) {
            console.log(error.response.data)
            return {
                success: false,
                error: {
                    statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                    errors: error.response?.data?.errors[0]
                }
            }
        }
    }

    async getTransactions(query: GetTransactionsDto): Promise<R.GetTransactionsResponseProps> {
        try {
            const response = await this.api.get('/transactions', { params: query });
            return response.data;
        } catch (error) {
            return {
                statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                ...error.response?.data
            }
        }
    }

    async refundTransaction(transactionId: string): Promise<R.RefundTransactionResponseProps|R.ErrorResponseProps> {
        try {
            const response = await this.api.post(`/transactions/${transactionId}/refund`);
            return response.data;
        } catch (error) {
            return {
                statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                ...error.response?.data
            }
        }
    }

    async _getCardHashPublicKey(): Promise<R.GetPublicKeyResponseProps|R.ErrorResponseProps> {
        try {
            const response = await this.api.get('card_hash_key');
            return {
                publicKey: response.data.public_key,
                publicKeyId: response.data.public_key_id
            }
        } catch (error) {
            return {
                statusCode: error.response?.status || HttpStatus.BAD_REQUEST,
                ...error.response?.data
            }
        }
    }

    async createCardHash(data: CreditCardDto): Promise<string|R.ErrorResponseProps> {
        const response = await this._getCardHashPublicKey();

        const isError = (res: R.GetPublicKeyResponseProps|R.ErrorResponseProps): res is R.ErrorResponseProps => {
            return 'statusCode' in res && 'errors' in res;
        }

        if (isError(response)) {
            return response;
        } 

        const { publicKey, publicKeyId } = response;


        const esc = encodeURIComponent;
        const queryString = Object.keys(data).map(key => `${esc(key)}=${esc(data[key]).trim()}`).join('&');

        const encryptBuffer = crypto.publicEncrypt({
            key: publicKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            passphrase: publicKeyId
        }, Buffer.from(queryString));

        const encryptedString = encryptBuffer.toString('base64');
            
        return `${publicKeyId}_${encryptedString}`
    }
}
