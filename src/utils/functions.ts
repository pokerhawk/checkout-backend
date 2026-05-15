import { CreditCardBrands } from "@prisma/client";
import { CardBrandEnum } from "src/services/marlim/dto/marlim.dto";

export const removeSpaces = (string: string): string =>{
  return string.replace(/\s+/g, '');
}

export const onlyNumbers = (string: string): string => {
  return string.replace(/\D+/g, '');
}

export const creditCardNumberToBrandDB = (cardNumber: string) =>{
  if(!cardNumber)return undefined;
  const number = cardNumber.replace(/\D/g, '');
  let response: CreditCardBrands;

  if (/^4/.test(number)) {
    response = CreditCardBrands.visa;
  }

  if (/^5[1-5]/.test(number) || /^2(2[2-9][1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)/.test(number)) {
    response = CreditCardBrands.mastercard;
  }

  if (/^3[47]/.test(number)) {
    response = CreditCardBrands.americanExpress;
  }

  if (
    /^(4011|4312|4389|4514|4576|5041|5067|5090|6277|6362|6363)/.test(number)
  ) {
    response = CreditCardBrands.elo;
  }

  if (/^6062/.test(number)) {
    response = CreditCardBrands.hiperCard;
  }

  return response;
}

export const creditCardNumberToBrand = (cardNumber: string) =>{
  const number = cardNumber.replace(/\D/g, '');
  let response: CardBrandEnum;

  if (/^4/.test(number)) {
    response = CardBrandEnum.VISA;
  }

  if (/^5[1-5]/.test(number) || /^2(2[2-9][1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)/.test(number)) {
    response = CardBrandEnum.MASTERCARD;
  }

  if (/^3[47]/.test(number)) {
    response = CardBrandEnum.AMEX;
  }

  if (
    /^(4011|4312|4389|4514|4576|5041|5067|5090|6277|6362|6363)/.test(number)
  ) {
    response = CardBrandEnum.ELO;
  }

  if (/^6062/.test(number)) {
    response = CardBrandEnum.HIPERCARD;
  }

  return response;
}

export function numberToBRL(value: string | number){
  if(typeof value === 'number')value = value.toString();
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(parseFloat(value.replace(/\D/g, "")) / 100);
}

export const percentStringToNumber = (percent: string): number => {
  return parseFloat(percent.replace("%", ""));
}

export const toPercentString = (value: number): string => {
  return value.toFixed(2) + "%";
}

export const normalizeName = (name: string) => {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export const convertUTCtoSaoPauloTime = (date: Date) =>{
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const saoPauloTimeString = formatter.format(new Date(date));

  const leftSide = saoPauloTimeString.split(",")[0].split("-");
  const rightSide = saoPauloTimeString.split(", ")[1].split(":");

  const saoPauloTimeDate = new Date(`${leftSide[0]}-${leftSide[1]}-${leftSide[2]}T${rightSide[0]}:${rightSide[1]}:${rightSide[2]}.000Z`);

  return saoPauloTimeDate;
}

export const calculateBankDigit = (bankCode: string | number): string => {
  const bank = bankCode.toString().padStart(3, '0');

  const weight = [9, 8, 7];
  let sum = 0;

  for (let i = 0; i < 3; i++) {
    sum += Number(bank[i]) * weight[i];
  }

  const leftover = sum % 11;
  const value = 11 - leftover;

  if (value === 10 || value === 11) return "0";

  return value.toString();
}


