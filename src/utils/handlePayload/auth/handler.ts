export const handleCreateSellerPayload = (data: any) =>{ //TODO: not in use
	const payload = {
		cnpj: data.cnpj,
		companyName: data.name,
		email: data.email,
		password: data.password,
		ip: "",
		webhook: "",
		account: "",
		address: "",
		contact: ""
	}
}

// {
//     "cnpj": "17887299879878",
//     "companyName": "Cyd",
//     "fantasyName": "Cyd",
//     "sellerUrl": "barte.com.br",
//     "ip": "102.168.0.1",
//     "webhook": "https://webhook-test.com/331f79e7e78dc080b8f4c5835e39ebfe",
//     "email": "testeee@barte.com",
//     "password": "teste123456",
//     "address": {
//         "country": "BR",
//         "state": "RJ",
//         "city": "Duque de Caxias",
//         "district": "Vila são Luiz",
//         "street": "Avenida Brasil",
//         "zipCode": "25086179",
//         "number": "839",
//         "complement": "Apto 201"
//     },
//     "contact": {
//         "name": "Xbote",
//         "email": "xbote@barte.com",
//         "countryCode": "+55",
//         "phone": "71974800683"
//     },
//     "account": {
//         "bank": "5",
//         "issuer": "144111",
//         "issuerDigit": "6",
//         "number": "1425",
//         "bankDigit": "5",
//         "accountType": "CHECKING_ACCOUNT",
//         "pixKey": "50307285030",
//         "pixKeyType": "DOCUMENT"
//     }
// }
