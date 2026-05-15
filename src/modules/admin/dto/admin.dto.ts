import { IsBoolean, IsOptional, IsString } from "class-validator";

export class UpdateEstablishmentActiveDto {
  @IsString()
  establishmentId: string;

  @IsBoolean()
  active: boolean;
}

export class UpdateEstablishmentCbkDto {
  @IsString()
  establishmentId: string;

  @IsOptional()
  @IsBoolean()
  cbkFixed: boolean;

  @IsOptional()
  @IsBoolean()
  cbkGuarantee: boolean;
}
