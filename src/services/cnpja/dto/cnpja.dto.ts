import { IsBoolean, IsEnum, IsNumber, IsObject, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { CompanyType } from "src/services/marlim/dto/marlim.dto";

interface MemberI {
  since: string;
  person: {
    id: string;
    type: string;
    name: string;
    taxId: string;
    age: string;
  },
  role: StatusI;
}

interface CompanyI {
  members?: MemberI[];
  id?: number;
  name?: string;
  equity?: number;
  nature: StatusI;
  size: StatusI;
  simples?: {
    optant: boolean;
    since: string | null;
  },
  simei?: {
    optant: boolean;
    since: string | null;
  }
}

interface StatusI {
  id: number;
  text: string;
  acronym?: CompanyType;
}

interface AddressI {
  municipality: number;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  details: any; //
  zip: string;
  country: {
    id: number;
    name: string;
  }
}

interface PhoneI {
  type: string;
  area: string;
  number: string;
}

interface EmailI {
  ownership: string;
  address: string;
  domain: string;
}

interface RegistrationI {
  number: string;
  state: string;
  enabled: boolean;
  statusDate: string;
  status: StatusI;
  type: StatusI;
}

interface IncentivesI {
  tribute: string;
  benefit: string;
  purpose: string;
  basis: string;
}

interface SuframaI {
  number: string;
  since: string;
  approved: boolean;
  approvalDate: string;
  status: StatusI;
  incentives: IncentivesI[]
}

export class CnpjaDto {
    @IsString()
    updated: string;

    @IsString()
    taxId: string;

    @IsString()
    alias: string;

    @IsString()
    founded: string;

    @IsBoolean()
    head: boolean;

    @IsObject()
    company: CompanyI;

    @IsString()
    statusDate: string;

    @IsObject()
    status: StatusI;

    @IsObject()
    address: AddressI;

    @IsObject()
    mainActivity: StatusI;

    @IsString()
    phones: PhoneI[];

    @IsString()
    emails: EmailI[];

    @IsString()
    sideActivities: StatusI[];

    @IsString()
    registrations: RegistrationI[];

    @IsString()
    siframa: SuframaI[];
}
