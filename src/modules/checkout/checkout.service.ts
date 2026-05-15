import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ChargebackOwnerEnum, TaxPayerEnum } from '@prisma/client';
import { ClientService } from 'src/client/client.service';
import { MarlimService } from 'src/services/marlim/marlim.service';
import { creditCardNumberToBrand, numberToBRL } from 'src/utils/functions';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);
  constructor(
    private readonly prisma: ClientService,
    private readonly MarlimService: MarlimService,
  ) {}

  async getBanner(id: string) {
    const user = await this.prisma.user.findUnique({where:{id}});
    if(['sub_seller', 'co_seller'].includes(user.userType))id = user.ownerId;
    const banner = await this.prisma.image.findFirst({
      where:{userId: id, type: 'banner'},
    })
    if(!banner) return HttpStatus.BAD_REQUEST;
    return banner;
  }

  async businessInfo(){
    return await this.prisma.user.findFirst({
      where: {
        userType: 'owner',
      },
      select: {
        name: true,
        Establishment: true
      }
    })
  }

  async getMarlimTax(sellerId: string, netValue: number, cardNumber: string, chargebackOwner: ChargebackOwnerEnum, taxPayer: TaxPayerEnum, installmentAmount: number){
    const installmentsOptions = [];
    const compareInstallments = [];
    const compareTaxes = [];
    const creditCardBrandName = creditCardNumberToBrand(cardNumber);

    const seller = await this.prisma.user.findUnique({where: {id: sellerId}, include: {Establishment: true}});
    if(!seller.Establishment?.taxTableId)throw new BadRequestException("Tabela de taxa não associada ao vendedor");

    const { taxTable, baseTable, cbkTable } = await this.prisma.$transaction(async (tx) => {
      const taxTable = await tx.taxTable.findUnique({where: {id: seller.Establishment.taxTableId}});
      const baseTable = await tx.taxTable.findUnique({where: {id: taxTable.baseTableId}});
      const cbkTable = await tx.taxTable.findFirst({where: {acquirer: 'marlin', isChargeBackTable: true}});
      return {taxTable, baseTable, cbkTable};
    });

    // CBK garantido
    if(seller.Establishment.cbkGuarantee === true){
      if(taxPayer === 'client' && chargebackOwner == 'acquirer'){
        for(let i = 0; i < installmentAmount; i++){
          const installmentIndex = i+1;
          const platformPercentage = Number(taxTable[creditCardBrandName][installmentIndex].split("%")[0]);
          const marlimPercentage = Number(baseTable[creditCardBrandName][installmentIndex].split("%")[0]);
          const cbkPercentage = Number(cbkTable[creditCardBrandName][installmentIndex].split("%")[0]);

          const fullPercentage = platformPercentage + marlimPercentage + cbkPercentage;

          const value = Math.ceil(netValue * 100 / (100 - fullPercentage));

          compareTaxes.push((marlimPercentage + cbkPercentage));
          installmentsOptions.push({
            label: `${installmentIndex}x ${numberToBRL((value / 100 / installmentIndex).toFixed(2))}`,
            value: value.toString(),
          })
        }
      }

      if(taxPayer === 'client' && chargebackOwner == 'seller'){
        for(let i = 0; i < installmentAmount; i++){
          const installmentIndex = i+1;
          const platformPercentage = Number(taxTable[creditCardBrandName][installmentIndex].split("%")[0]);
          const marlimPercentage = Number(baseTable[creditCardBrandName][installmentIndex].split("%")[0]);

          const fullPercentage = platformPercentage + marlimPercentage;

          const value = Math.ceil(netValue * 100 / (100 - fullPercentage));

          compareTaxes.push((marlimPercentage));
          installmentsOptions.push({
            label: `${installmentIndex}x ${numberToBRL((value / 100 / installmentIndex).toFixed(2))}`,
            value: value.toString(),
          })
        }
      }

      if(taxPayer === 'establishment'){
        for(let i = 0; i < installmentAmount; i++){
          const installmentIndex = i+1;

          installmentsOptions.push({
            label: `${installmentIndex}x ${numberToBRL((netValue / 100 / installmentIndex).toFixed(2))}`,
            value: netValue.toString(),
          })
        }
      }
    }
    // CBK não garantido
    if(seller.Establishment.cbkGuarantee === false){
      if(taxPayer === 'client'){
        for(let i = 0; i < installmentAmount; i++){
          const installmentIndex = i+1;
          const platformPercentage = Number(taxTable[creditCardBrandName][installmentIndex].split("%")[0]);
          const marlimPercentage = Number(baseTable[creditCardBrandName][installmentIndex].split("%")[0]);

          const fullPercentage = platformPercentage + marlimPercentage;

          const value = Math.ceil(netValue * 100 / (100 - fullPercentage));

          compareTaxes.push((marlimPercentage));
          installmentsOptions.push({
            label: `${installmentIndex}x ${numberToBRL((value / 100 / installmentIndex).toFixed(2))}`,
            value: value.toString(),
          })
        }
      }

      if(taxPayer === 'establishment'){
        for(let i = 0; i < installmentAmount; i++){
          const installmentIndex = i+1;

          installmentsOptions.push({
            label: `${installmentIndex}x ${numberToBRL((netValue / 100 / installmentIndex).toFixed(2))}`,
            value: netValue.toString(),
          })
        }
      }
    }

    // Busca taxas na marlim
    const installments = await this.MarlimService.getInstallments({
      net_value: netValue,
      card_brand: creditCardBrandName,
      pt_br: true,
      chargeback_owner: chargebackOwner
    });

    if(!installments)return HttpStatus.BAD_REQUEST;

    installments.forEach((installment, i) => {
      if(i === (installmentAmount))return;
      const devisor = Number(i)+1;
      const platformPercentage = Number(taxTable[creditCardBrandName][devisor].split("%")[0]);
      const checkoutTax = Math.ceil(netValue * 100 / (100 - platformPercentage)) - netValue;

      compareTaxes.push((installment.interest_rate));
      //Valor pago pelo cliente = Valor do link / (1 - (taxa/100)) 
      compareInstallments.push({
        label: `${devisor}x ${numberToBRL((installment.pt_br.installment_value + (checkoutTax/100)/devisor).toFixed(2))}`,
        value: (Math.ceil(installment.amount + checkoutTax)).toString(),
      })
    })

    // Comparar % para ver se estão corretamente preenchidas
    let taxesDoNotMatch = false;
    let index = 0;
    console.log(`Marlim + cbk(${seller.Establishment.cbkGuarantee})`)
    do {
      console.log(`${index+1}x: ${compareTaxes[index]}% (cbk = ${cbkTable[creditCardBrandName][index]})`)
      if(compareTaxes[index] != compareTaxes[index+installmentAmount]) taxesDoNotMatch = true;
      index++;
    } while (compareTaxes[index-1] === compareTaxes[index-1+installmentAmount] && index < installmentAmount);

    // Se taxas não baterem retorna erro
    // if(taxesDoNotMatch)throw new HttpException("Tabela não configurada corretamente, contate o suporte.", HttpStatus.BAD_REQUEST);

    this.logger.log("Installment Options:");
    this.logger.log(installmentsOptions);
    return installmentsOptions;
  }
}

