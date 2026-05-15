export interface TransactionPayloadI {
  nsu: string;
  amount: number;
  status: string;
  card_id: string;
  item_id: string;
  net_value: number;
  card_brand: string;
  paid_amount: number;
  date_created: string;
  date_updated: string;
  installments: string;
  payment_method: string;
  transaction_id: string;
  refunded_amount: number;
  card_holder_name: string;
  card_last_digits: string;
  authorized_amount: number;
  card_first_digits: string;
  authorization_code: string;
  acquirer_status_code: string;
  acquirer_status_message: string;
}
