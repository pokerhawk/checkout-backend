import { IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { UserTypeEnum } from "@prisma/client";

export class CreateAccountDto {
    @IsOptional()
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(4)
    @MaxLength(20)
    @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'Password is too weak'
    })
    password: string;

    @IsOptional()
    @IsEnum(UserTypeEnum)
    userType: UserTypeEnum;

    @IsOptional()
    @IsString()
    businessId: string;
}

