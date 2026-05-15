import { SaleStatusEnum } from "@prisma/client";

export type OptionalParams = {
    businessId?: string;
    status?: SaleStatusEnum;
    fromDate?: string;
    toDate?: string;
}

