import { IsEnum, IsString } from "class-validator";
import { UserTypeEnum } from "@prisma/client";

export class UpdateUserAccessDto {
    @IsString()
    userId: string;
    
    @IsEnum(UserTypeEnum)
    userType: UserTypeEnum;
}

