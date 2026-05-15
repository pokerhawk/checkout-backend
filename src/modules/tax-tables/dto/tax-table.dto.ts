import { IsArray, IsOptional, IsString } from "class-validator";

export class CreateTaxTableDto {
  @IsString()
  name: string;

  @IsString()
  acquirer: string;

  @IsArray()
  @IsString({ each: true })
  mastercard: string[];

  @IsArray()
  @IsString({ each: true })
  visa: string[];

  @IsArray()
  @IsString({ each: true })
  dinersClub: string[];

  @IsArray()
  @IsString({ each: true })
  cabal: string[];

  @IsArray()
  @IsString({ each: true })
  jcb: string[];

  @IsArray()
  @IsString({ each: true })
  discover: string[];

  @IsArray()
  @IsString({ each: true })
  banescard: string[];

  @IsArray()
  @IsString({ each: true })
  aura: string[];

  @IsArray()
  @IsString({ each: true })
  americanExpress: string[];

  @IsArray()
  @IsString({ each: true })
  elo: string[];

  @IsArray()
  @IsString({ each: true })
  hiperCard: string[];

  @IsArray()
  @IsString({ each: true })
  hiper: string[];

  @IsOptional()
  @IsString()
  baseTableId: string;
}

export class UpdateTaxTableDto {
  @IsString()
  tableId: string;

  @IsString()
  name: string;

  @IsString()
  acquirer: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mastercard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  visa?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dinersClub?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cabal?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  jcb?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  discover?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  banescard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  aura?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  americanExpress?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  elo?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hiperCard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hiper?: string[];

  @IsOptional()
  @IsString()
  baseTableId: string;
}

export class BackOfficeTaxTableDto {
  @IsOptional()
  @IsString()
  tableId?: string;

  @IsString()
  acquirer: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mastercard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  visa?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dinersClub?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cabal?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  jcb?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  discover?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  banescard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  aura?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  americanExpress?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  elo?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hiperCard?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hiper?: string[];
}

export class AssignTableDto {
  @IsString()
  userId: string;

  @IsString()
  tableId: string;
}
