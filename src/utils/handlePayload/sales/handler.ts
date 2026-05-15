import { Client, CreditCard, Establishment, ExternalAccounts, Link, TaxTable, User } from "@prisma/client";
import { CreateSalesDto } from "src/modules/sales/dto/create-sales.dto";
import { TransactionDto } from "src/services/marlim/dto/marlim.dto";
import { normalizeName, percentStringToNumber } from "src/utils/functions";

export const handleCreateMarlimTransactionPayload = (data: CreateSalesDto, link: Link, seller: User, client: Client, firstTransaction: Date, lastTransaction: Date, est: Establishment, creditCard: CreditCard, taxTable: TaxTable, baseTaxTable: TaxTable, cbkTable: TaxTable, externalAccount: ExternalAccounts) => {
    const marlimPercentage = percentStringToNumber(baseTaxTable[creditCard.brand][data.client.creditCard.installments]);
    const platformPercentage = percentStringToNumber(taxTable[creditCard.brand][data.client.creditCard.installments]);
    const cbkPercentage = percentStringToNumber(cbkTable[creditCard.brand][data.client.creditCard.installments]);

    let payload: TransactionDto = {
        item_id: data.linkId,
        amount: data.salePrice,
        installments: data.client.creditCard.installments.toString(),
        chargeback_owner: link.chargebackOwner,
        external_sub_seller_id: data.sellerId,
        external_sub_seller_document_number: seller.document,
        soft_descriptor: "Checkout-pay", // Max 13 characters
        card_holder_name: normalizeName(data.client.creditCard.cardHolder),
        card_number: data.client.creditCard.cardNumber.replace(/\D/g, ''),
        card_expiration_date: `${data.client.creditCard.expiryMonth}${data.client.creditCard.expiryYear.replace(/^.*(?=\d{2}$)/, '')}`,
        card_cvv: data.client.creditCard.cvv,
        customer: {
            name: data.client.name,
            email: data.client.email,
            document_number: data.client.document,
            phone: {
                country_code: '55',
                area_code: data.client.codeArea,
                number: data.client.phone? data.client.phone.replace(/^\d{2}/, ''): null,
            },
            address: {
                zipcode: data.client.address.zipCode,
                country: 'BR',
                state: data.client.address.uf,
                city: data.client.address.city,
                neighborhood: data.client.address.neighborhood,
                street: data.client.address.street,
                number: data.client.address.number,
            }
        },
        travel_information: {
            line_itens: [
                {
                    unit_price: data.salePrice,
                    quantity: 1,
                    product_sku: link.id,
                    product_name: link.name,
                    passenger: {
                        name: data.travelData.passengers[0].name,
                        email: data.client.email,
                        status: 'standard', // TODO: status: standard, gold, platinum
                        type: 'ADT', // TODO: type: ADT, CNN, INF, YTH, STU, SCR, MIL
                        document_number: data.client.document,
                        country: 'BR',
                        phone: {
                            country_code: '55',
                            area_code: data.client.codeArea,
                            number: data.client.phone? data.client.phone.replace(/^\d{2}/, ''): null,
                        }
                    }
                }
            ],
            actual_final_destination: data.travelData.isRoundTrip? data.travelData.originAirport: data.travelData.destinationAirport,
            complete_route: data.travelData.isRoundTrip? `${data.travelData.originAirport}-${data.travelData.destinationAirport}:${data.travelData.destinationAirport}-${data.travelData.originAirport}`:`${data.travelData.originAirport}-${data.travelData.destinationAirport}`,
            departure: {
                date: data.travelData.departureDate,
                time: data.travelData.departureTime
            },
            journey_type: data.travelData.isRoundTrip? 'roundtrip': 'oneway', // TODO: enum type it
            number_of_passengers: data.travelData.passengers.length,
            passengers: data.travelData.passengers,
            legs: [
                {
                    origination: data.travelData.originAirport,
                    destination: data.travelData.destinationAirport,
                    departure: {
                        date: data.travelData.departureDate,
                        time: data.travelData.departureTime
                    },
                    carrier_code: data.travelData.departureAirline
                },
            ],
        },
        webhook_url: 'https://api.sistemapay.com.br/webhook/marlim',
        // net_value: link.price + (link.price * platformPercentage)/ 100, // valor base + % da plataforma
        net_value: link.price,
        dfp_id: data.linkId,
    };

    // Split
    if(externalAccount){ // TODO: required??
        const subSellerSplitWithCBK = Math.ceil(link.price - (link.price * (marlimPercentage + platformPercentage + cbkPercentage) / 100));
        const subSellerSplitWithoutCBK = Math.ceil(link.price - (link.price * (marlimPercentage + platformPercentage) / 100));
        const subSellerSplitAmount = est.cbkGuarantee && link.chargebackOwner === 'seller'? subSellerSplitWithCBK: subSellerSplitWithoutCBK;
        // payload.sub_seller_id = externalAccount.externalId,
        payload.split = [
            {
                sub_seller_id: externalAccount.externalId,
                amount: link.taxPayer === 'client'? link.price: subSellerSplitAmount
            }
        ]
    }

    if(est && firstTransaction && lastTransaction){
        payload.metadata = {
            customer_registration_date: client.createdAt.toISOString(),
            customer_first_transaction_date: firstTransaction.toISOString(),
            customer_last_transaction_date: lastTransaction.toISOString(),
            sub_seller_social_name: est.proof,
            sub_seller_date_created: est.createdAt.toISOString(),
        };
    }

    if(data.simulate_status)payload.simulate_status = data.simulate_status;
    if(data.simulate_refused_code)payload.simulate_refused_code = data.simulate_refused_code;
    if(data.client.address.complement)payload.customer.address.complement = data.client.address.complement;
    if(data.travelData.isRoundTrip) payload.travel_information.legs.push({
        origination: data.travelData.destinationAirport,
        destination: data.travelData.originAirport,
        departure: {
            date: data.travelData.returnDate,
            time: data.travelData.returnTime,
        },
        carrier_code: data.travelData.returnAirline,
    })
    // payload.card_id = '';
    // payload.card_hash = ''; // TODO: Resolver isso
    // payload.webhook_auth_token = '';
    // console.log(payload.travel_information.line_itens)
    // console.log(payload.travel_information.passengers)
    // console.log(payload.travel_information.legs)

    return payload;
}

export const marlimAcquirerStatusCodeToMessage = (code: string) => {
    let message: string|null = null;
    if(code === "1000")message = "Transação não aprovada pelo banco";
    if(code === "1011")message = "Dados incorretos do cartão";
    if(code === "1016")message = "Cartão sem saldo";
    if(code === "5000")message = "Erro bancário genérico";
    if(code === "0001")message = "Transação não aprovada pelo antifraude";
    if(code === "0002")message = "Transação Falhou durante processamento";
    if(code === "0003")message = "Transação Reembolsada";
    if(code === "0000")message = "Valor Capturado no Cartão";
    return message;        
}

