import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ClientService } from 'src/client/client.service';
import * as bcrypt from 'bcrypt'
import { CreateAccountDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';
import { userToReturnMapper } from 'src/utils/mappers/user-to-return.mapper';
import { TwoFactorAuthService } from './two-factor-auth.service';

export type loginProps = {
    email: string;
    password: string;
    code: string;
}

type userJwtProps = {
    sub: string;
    email: string;
    name?: string;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: ClientService,
        private readonly jwtService: JwtService,
        private readonly twoFactorService: TwoFactorAuthService,
    ){}

    validateApiKey(apiKey: string){
        // const apiKeys: Array<string> = [process.env.API_KEY];
        const apiKeys: string[] = process.env.API_KEY?.split(',') ?? [];
        return apiKeys.find(key => key == apiKey)
    }

    async validateUser(email: string, password: string){
        const account = await this.prisma.user.findUnique({where: {email: email}})
        if (account && await bcrypt.compare(password, account.password)) {
            return userToReturnMapper(account);
        }
        return;
    }

    async register(userPayload: CreateAccountDto){
        const account = {
            ...userPayload,
            password: bcrypt.hashSync(userPayload.password, 10)
        };

        const owner = await this.prisma.user.findFirst({ // TODO: make this better
            where: {userType: 'owner'}
        })

        const emailExists = await this.prisma.user.findFirst({where:{email: account.email}})
        if(emailExists)throw new BadRequestException("Este email já existe")

        const create = await this.prisma.user.create({
            data: {
                name: account.name??account.name,
                email: account.email,
                password: account.password,
                ownerId: owner?.id?? owner.id,
            }
        })

        if(!create)
            return HttpStatus.BAD_REQUEST
        return HttpStatus.OK
    }

    async isAuthenticated(email: string){
        const account = await this.prisma.user.findUnique({where:{email}});
        if(!account){
            return{
                statusCode: HttpStatus.BAD_REQUEST,
                message: "Usuário não existe"
            }
        }

        if(account.mfaEnabled){
            return { mfaEnabled: true }
        } else {
            const qrcode = await this.twoFactorService.generateTwoFactorAuthSecret(account.email);
            return {
                mfaEnabled: false,
                qrcode
            };
        }
    }

    async login(userPayload: loginProps){
        const account = await this.prisma.user.findUnique({where:{email: userPayload.email}})
        if(!account)throw new HttpException('User not found', HttpStatus.NOT_FOUND);

        const verifyCode = await this.twoFactorService.verifyTwoFaCode(userPayload.code, account)
        if(verifyCode === false)throw new HttpException('Wrong code', HttpStatus.BAD_REQUEST);

        const validateUser = await this.validateUser(account.email, userPayload.password);
        if(!validateUser)throw new HttpException('Wrong password', HttpStatus.BAD_REQUEST);

        const accountJwt: userJwtProps = {
            sub: validateUser.id,
            email: validateUser.email,
            name: validateUser.name,
        };

        await this.prisma.user.update({
            where: {id: account.id},
            data: {
                mfaEnabled: false,
                mfaSecret: undefined
            }
        })
        
        return {
            message: `Bem vindo ${account.name}`,
            accountId: account.id,
            type: account.userType,
            access_token: this.jwtService.sign(accountJwt),
            refresh_token: this.jwtService.sign(accountJwt, { expiresIn: '16h' }),
        }
    }
}
