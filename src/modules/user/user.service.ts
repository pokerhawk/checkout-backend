import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Establishment, Prisma, User } from '@prisma/client';
import { ClientService } from 'src/client/client.service';
import { paginated, skipOption } from 'src/utils/pagination/pagination';
import * as bcrypt from 'bcrypt'
import { GetSellerFiltersDto, GetUsersFiltersDto, UpdateAcquirerDto } from './dto/user.dto';
import { CreateAccountDto } from '../auth/dto/register.dto';
import { onlyNumbers } from 'src/utils/functions';

@Injectable()
export class UserService {
    constructor(
        private readonly prisma: ClientService,
    ){}

    async createCoOrSubSeller(loggedUserId: string, body: CreateAccountDto){
        let isNotSeller = false;
        let establishment: Establishment|null = null;
        let owner: User|null = null;
        const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});

        if(['admin', 'owner', 'support'].includes(user.userType)){
            isNotSeller = true;
            establishment = await this.prisma.establishment.findUnique({where: {id: body.businessId}});
            owner = await this.prisma.user.findUnique({where: {id: establishment.ownerId}});
        } else if(!['sub_seller', 'co_seller'].includes(body.userType))return HttpStatus.BAD_REQUEST;

        const subSeller = await this.prisma.user.create({
            data: {
                userType: body.userType,
                name: body.name,
                email: body.email,
                password: bcrypt.hashSync(body.password, 10),
                acquirer: user.acquirer,
                ownerId: body.businessId && isNotSeller? establishment.ownerId: loggedUserId,
                establishmentId: isNotSeller? establishment.id: user.establishmentId? user.establishmentId: undefined,
            }
        })

        if(!subSeller)return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async updatePassword(userId: string, newPassword: string, oldPassword: string){
        const user = await this.prisma.user.findFirst({
            where: {
                id: userId,
                password: bcrypt.hashSync(oldPassword, 10),
            }
        })

        if(!user) return HttpStatus.BAD_REQUEST;

        const update = await this.prisma.user.update({
            where: {id: userId},
            data: {password: bcrypt.hashSync(newPassword, 10)}
        })

        if(!update) return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async getUserById(loggedUserId: string, userId:string){
        const loggedUser = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!loggedUser)return HttpStatus.BAD_REQUEST;
        const { password, ...userAccount } = loggedUser;
        if(loggedUser.userType != 'seller'){
            const seller = await this.prisma.user.findUnique({where: {id: userId}});
            if(!seller)return HttpStatus.BAD_REQUEST;
            const { password, ...sellerAccount } = seller;
            return sellerAccount;
        }
        return userAccount;
    }

    async getSellers(loggedUserId: string, query:GetSellerFiltersDto){
        const { userType } = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        if(!['admin', 'owner'].includes(userType))return HttpStatus.UNAUTHORIZED;

        const whereOptions: Prisma.UserWhereInput = {
            userType: 'seller',
        }
        if(query.name) whereOptions.name = query.name;
        if(query.email) whereOptions.email = query.email;

        const [sellers, sellersCount] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                where: whereOptions,
                include: {
                    Establishment: true
                },
                orderBy: {createdAt: 'desc'},
                take: query.rows,
                skip: skipOption(query.rows, query.page),
            }),
            this.prisma.user.count({
                where: whereOptions,
            })
        ])

        return paginated(sellers, sellersCount, query.page, query.rows);
    }

    async getSubSellers(loggedUserId: string, query:GetSellerFiltersDto){
        const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});
        const whereOptions: Prisma.UserWhereInput = {
            userType: {in: ['sub_seller', 'co_seller', 'seller']},
            ownerId: user.userType === 'co_seller'? user.ownerId: loggedUserId,
        }
        if(query.name) whereOptions.name = query.name;
        if(query.email) whereOptions.email = query.email;

        const [subSellers, subSellersCount] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                where: whereOptions,
                include: {
                    Establishment: true
                },
                orderBy: {createdAt: 'desc'},
                take: query.rows,
                skip: skipOption(query.rows, query.page),
            }),
            this.prisma.user.count({
                where: whereOptions,
            })
        ])

        return paginated(subSellers, subSellersCount, query.page, query.rows);
    }

    async getAllUserInfo(loggedUserId: string){
        const user = await this.prisma.user.findUnique({
            where: {id: loggedUserId},
            select: {
                name: true,
                document: true,
                birthdate: true,
                phone: true,
                userType: true,
                email: true,
                Address: true,
                Establishment: {include: { ExternalAccounts: true }},
            }
        });
        return user;
    }

    async getUsers(loggedUserId:string, query: GetUsersFiltersDto){
        const { userType } = await this.prisma.user.findUnique({where:{id: loggedUserId}});
        if(!['admin', 'owner', 'support'].includes(userType))return HttpStatus.UNAUTHORIZED;

        const whereOptions: Prisma.UserWhereInput = {
            userType: {
                not: "owner",
            },
        };
        if(query.businessId) whereOptions.establishmentId = query.businessId;
        if(query.name) whereOptions.name = query.name;
        if(query.email) whereOptions.email = query.email;

        const [users, usersCount] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                where: whereOptions,
                orderBy: {
                    createdAt: 'desc'
                },
                take: query.rows,
                skip: skipOption(query.rows, query.page),
                select: {
                    id: true,
                    name: true,
                    userType: true,
                    email: true,
                    ownerId: true,
                    acquirer: true,
                    establishmentId: true,
                    createdAt: true,
                    updatedAt: true,
                }
            }),
            this.prisma.user.count({
                where: whereOptions
            }),               
        ]);

        return paginated(users, usersCount, query.page, query.rows);
    }

    async getUserClients(loggedUserId: string, rows: number, page: number){
        let whereOptions: Prisma.ClientWhereInput = { userId: loggedUserId };
        const user = await this.prisma.user.findUnique({where:{id: loggedUserId}});
        if(['sub_seller', 'co_seller'].includes(user.userType))whereOptions = { userId: user.ownerId };
        const [clients, clientsCount] = await this.prisma.$transaction([
            this.prisma.client.findMany({
                where: whereOptions,
                orderBy: {
                    createdAt: 'desc'
                },
                take: rows,
                skip: skipOption(rows, page),
            }),
            this.prisma.client.count({
                where: whereOptions,
            }),
        ])

        return paginated(clients, clientsCount, page, rows);
    }

    async updateUser(loggedUserId: string, body: Partial<User>){
        const account = await this.prisma.user.findUnique({where:{id: loggedUserId}});
        const update = await this.prisma.user.update({
            where:{id: loggedUserId},
            data: {
                name: body.name? body.name: account.name,
                email: body.email? body.email: account.email,
                password: body.password? bcrypt.hashSync(body.password, 10) : account.password,
                document: body.document? onlyNumbers(body.document): account.document,
                birthdate: body.birthdate? body.birthdate: account.birthdate,
                phone: body.phone? onlyNumbers(body.phone): account.phone,
            }
        })

        if(update){
            return {
                statusCode: HttpStatus.OK,
                message: "Atualizado com sucesso"
            }
        }
        throw new HttpException('Algo deu errado', HttpStatus.BAD_REQUEST);
    }

    async updateAcquirer(loggedUserId: string, body: UpdateAcquirerDto){
        const user = await this.prisma.user.findUnique({where:{id: loggedUserId}})

        if(!['owner', 'admin'].includes(user.userType))return HttpStatus.UNAUTHORIZED;

        const update = await this.prisma.user.update({
            where:{ id: body.id },
            data: {
                acquirer: body.acquirer
            }
        })

        if(!update)return HttpStatus.BAD_REQUEST;
        return HttpStatus.OK;
    }

    async updateBanner(loggedUserId:string, file:Express.Multer.File){
        const isValid = file && (file.mimetype == 'image/png' || file.mimetype == 'image/jpeg')? true : false;
        const banner = await this.prisma.image.findFirst({
            where:{
                userId: loggedUserId,
                type: 'banner'
            }
        });

        if(!isValid)return HttpStatus.BAD_REQUEST;
        if(!banner){
            await this.prisma.image.create({
                data: {
                    data: new Uint8Array(file.buffer),
                    mimeType: file.mimetype,
                    size: file.size,
                    filename: file.originalname,
                    userId: loggedUserId
                }
            })
        } else {
            await this.prisma.image.update({
                where: {id: banner.id},
                data: {
                    data: new Uint8Array(file.buffer),
                    mimeType: file.mimetype,
                    size: file.size,
                    filename: file.originalname,
                }
            })
        }

        return HttpStatus.OK;
    }

    async getBanner(loggedUserId:string){
        const user = await this.prisma.user.findUnique({where: {id: loggedUserId}});        
        const image = await this.prisma.image.findFirst({
            where:{
                userId: ['sub_seller', 'co_seller'].includes(user.userType)? user.ownerId: loggedUserId,
                type: 'banner'
            }
        });
        if(!image)return HttpStatus.BAD_REQUEST;
        return image;
    }

    async updateProfilePic(loggedUserId:string, file:Express.Multer.File){
        const isValid = file && (file.mimetype == 'image/png' || file.mimetype == 'image/jpeg')? true : false;
        const picture = await this.prisma.image.findFirst({
            where:{
                userId: loggedUserId,
                type: 'profile'
            }
        });

        if(!isValid)return HttpStatus.BAD_REQUEST;
        if(!picture){
            await this.prisma.image.create({
                data: {
                    type: 'profile',
                    data: new Uint8Array(file.buffer),
                    mimeType: file.mimetype,
                    size: file.size,
                    filename: file.originalname,
                    userId: loggedUserId
                }
            })
        } else {
            await this.prisma.image.update({
                where: {id: picture.id},
                data: {
                    type: 'profile',
                    data: new Uint8Array(file.buffer),
                    mimeType: file.mimetype,
                    size: file.size,
                    filename: file.originalname,
                }
            })
        }

        return HttpStatus.OK;
    }

    async getProfilePic(loggedUserId:string){
        const image = await this.prisma.image.findFirst({
            where:{
                userId: loggedUserId,
                type: 'profile'
            }
        });
        if(!image)return HttpStatus.BAD_REQUEST;
        return image;
    }

    async softDelete(userId: string){
        const user = await this.prisma.user.findFirst({where: {id: userId}});
        return await this.prisma.user.update({
            where: {id: user.id},
            data: {
                deletedAt: new Date()
            }
        });
    }
}

