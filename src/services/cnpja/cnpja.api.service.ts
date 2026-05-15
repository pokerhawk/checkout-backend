import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { CnpjaDto } from './dto/cnpja.dto';

@Injectable()
export class CnpjaService {
    private readonly api = axios.create({
      baseURL: "https://open.cnpja.com/office",
      headers: {
        "Content-Type": "application/json",
      }
    })

    async getCnpjInfo(cnpj: string){
      try {
        const response = await this.api.get<CnpjaDto>(`${cnpj}`);
        return response.data;
      } catch (error) {
        console.log(error.response.data);
        return error.response.statusText;
      }
    }
}
