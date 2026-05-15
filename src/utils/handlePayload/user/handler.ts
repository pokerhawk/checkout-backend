import { Address, BankAccount, EntityTypeEnum, Establishment, User } from "@prisma/client";
import { CnpjaDto } from "src/services/cnpja/dto/cnpja.dto";
import { SubSellerDto } from "src/services/marlim/dto/marlim.dto";

export const buildCreateMarlimSubSellerPayload = (user: User, userAddress: Address, establishment: Establishment, estBankAccount: BankAccount, estAddress: Address, cnpja: Partial<CnpjaDto>, entityType: EntityTypeEnum) =>{
	let payload: SubSellerDto;
	if(entityType === 'PJ') payload = {
		business_name: establishment.fullName_SocialReason,
		social_name: establishment.fullName_SocialReason,
		email: establishment.email? establishment.email: user.email,
		webhook_url: 'https://api.sistemapay.com.br/webhook/marlimSubSeller',
		webhook_auth_token: process.env.API_KEY,
		document: establishment.cpf_cnpj,
		foundation_date: establishment.foundationDate,
		annual_revenue: Number(establishment.estimatedRevenue),
		website: 'https://portal.sistemapay.com.br', // TODO: change this to actual business website
		cnae_code: cnpja.mainActivity.id.toString(),
		legal_nature_code: cnpja.company.nature.id.toString(),
		company_type: cnpja.company.size.acronym,
		phone_number: {
			country_code: '+55',
			ddd: establishment.phone.slice(0, 2),
			number: establishment.phone.slice(2),
		},
		main_address: {
			country: 'BR',
			zip_code: estAddress.zipcode,
			state: estAddress.state,
			city: estAddress.city,
			neighborhood: estAddress.neighborhood,
			street: estAddress.address,
			number: estAddress.number,
			complementary: estAddress.complement ?? userAddress.complement
		},
		managing_partner: {
			name: user.name,
			document: user.document,
			birthdate: user.birthdate,
			email: user.email,
			phone_number: {
				country_code: '+55',
				ddd: user.phone.slice(0, 2),
				number: user.phone.slice(2)
			},
			address: {
				country: "BR",
				zip_code: userAddress.zipcode,
				state: userAddress.state,
				city: userAddress.city,
				neighborhood: userAddress.neighborhood,
				street: userAddress.address,
				number: userAddress.number,
				complementary: userAddress.complement ?? userAddress.complement
			}
		},
		bank_account: {
			bank: estBankAccount.bank, // TODO: converter Banco em numero do banco
			agency: estBankAccount.agency,
			agency_digit: estBankAccount.agencyDigit? estBankAccount.agencyDigit: '0',
			account_number: estBankAccount.number.slice(0, -1),
			account_digit: estBankAccount.number.slice(-1),
			type: estBankAccount.type == 'CC'? 'checking': 'savings',
			pix: {
				type: estBankAccount.pixType,
				key: estBankAccount.pixKey
			}
		}
	};

	if(entityType === 'PF') payload = {
		name: user.name,
		email: user.email,
		document: user.document,
		birthdate: user.birthdate,
		annual_revenue: Number(establishment.estimatedRevenue),
		// website: '',
		cnae_code: cnpja.mainActivity.id.toString(),
		legal_nature_code: cnpja.company.nature.id.toString(),
		company_type: cnpja.company.size.acronym,
		phone_number: {
			country_code: '+55',
			ddd: establishment.phone.slice(0, 2),
			number: establishment.phone.slice(2),
		},
		address: {
			country: 'BR',
			zip_code: estAddress.zipcode,
			state: estAddress.state,
			city: estAddress.city,
			neighborhood: estAddress.neighborhood,
			street: estAddress.address,
			number: estAddress.number,
			complementary: estAddress.complement ?? userAddress.complement
		},
		bank_account: {
			bank: estBankAccount.bank, // TODO: converter Banco em numero do banco
			agency: estBankAccount.agency,
			agency_digit: estBankAccount.agencyDigit? estBankAccount.agencyDigit: '0',
			account_number: estBankAccount.number.slice(0, 7),
			account_digit: estBankAccount.number.slice(7),
			type: estBankAccount.type == 'CC'? 'checking': 'savings',
			pix: {
				type: estBankAccount.pixType,
				key: estBankAccount.pixKey
			}
		}
	};

	return payload;
}

