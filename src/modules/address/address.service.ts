import { HttpStatus, Injectable } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';
import { onlyNumbers } from 'src/utils/functions';

@Injectable()
export class AddressService {
  constructor(
    private readonly prisma: ClientService,
  ) {}

  async createAddress(loggedUserId: string, payload: CreateAddressDto) {
    const [user, client] = await this.prisma.$transaction([
      this.prisma.user.findUnique({where: {id: loggedUserId}, include: {Address: true, Establishment: true}}),
      this.prisma.client.findUnique({where: {id: loggedUserId}, include: {Address: true}})
    ])

    const type = user? 'user' : client? 'client' : undefined;
    if(type === undefined) return HttpStatus.BAD_REQUEST;
    if(user?.Address || client?.Address){
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: "Já existe endereço"
      }
    }

    if(payload.phone)payload.phone = onlyNumbers(payload.phone);
    if(payload.zipcode)payload.zipcode = onlyNumbers(payload.zipcode);

    const address = await this.prisma.address.create({
      data: {
        ddd: payload.ddd?? payload.ddd,
        phone: payload.phone?? payload.phone,
        zipcode: payload.zipcode,
        state: payload.uf,
        city: payload.city,
        address: payload.address,
        neighborhood: payload.neighborhood,
        number: payload.number,
        complement: payload.complement?? payload.complement,
        userId: type === 'user'? user.id: null,
        clientId: type === 'client'? client.id: null,
        establishmentId: type === 'user' && user.Establishment.ownerId === user.id? user.establishmentId: null
      }
    })

    if(!address)return HttpStatus.BAD_REQUEST;
    return HttpStatus.OK
  }

  async updateAddress(loggedUserId: string, payload: UpdateAddressDto){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(['admin', 'owner', 'support'].includes(userType) && payload.userId){
      await this.prisma.address.update({
        where: {userId: payload.userId},
        data: {
          ddd: payload.ddd?? payload.ddd,
          phone: payload.phone?? payload.phone,
          zipcode: payload.zipcode?? payload.zipcode,
          state: payload.state?? payload.state,
          city: payload.city?? payload.city,
          address: payload.address?? payload.address,
          neighborhood: payload.neighborhood?? payload.neighborhood,
          number: payload.number?? payload.number,
          complement: payload.complement?? payload.complement,
        }
      })

      return HttpStatus.OK;
    }

    await this.prisma.address.update({
      where: {userId: loggedUserId},
      data: {
        ddd: payload.ddd?? onlyNumbers(payload.ddd).slice(0, 2),
        phone: payload.phone?? onlyNumbers(payload.phone).slice(2),
        zipcode: payload.zipcode,
        state: payload.state,
        city: payload.city,
        address: payload.address,
        neighborhood: payload.neighborhood,
        number: payload.number,
        complement: payload.complement?? payload.complement,
      }
    });

    return HttpStatus.OK;
  }

  async getAddress(loggedUserId: string, userId: string){
    const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
    if(['owner', 'admin', 'support'].includes(userType) && userId){
        const address = await this.prisma.address.findMany({where: {userId: userId}});
        return address;
    }

    const address = await this.prisma.address.findMany({where: {userId: loggedUserId}});
    return address;
  }
}
