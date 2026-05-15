import { Prisma } from '@prisma/client';

export type OwnerWithAddressRelations = Prisma.UserGetPayload<{
  include: {
    Address: true
  }
}>

export type OwnerWithRelations = Prisma.UserGetPayload<{
  include: {
    Establishment: {include: { BankAccount: true, Address: true }},
    Address: true
  }
}>

