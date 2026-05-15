-- CreateEnum
CREATE TYPE "UserTypeEnum" AS ENUM ('owner', 'admin', 'support', 'seller', 'co_seller', 'sub_seller');

-- CreateEnum
CREATE TYPE "LinkStatusEnum" AS ENUM ('active', 'disabled', 'paid');

-- CreateEnum
CREATE TYPE "ExternalAccountStatusEnum" AS ENUM ('active', 'inactive', 'pending', 'refused');

-- CreateEnum
CREATE TYPE "EntityTypeEnum" AS ENUM ('PF', 'PJ');

-- CreateEnum
CREATE TYPE "BankAccTypeEnum" AS ENUM ('CC', 'CP');

-- CreateEnum
CREATE TYPE "SaleStatusEnum" AS ENUM ('pending', 'confirmed', 'cancelled', 'denied');

-- CreateEnum
CREATE TYPE "PaymentMethodEnum" AS ENUM ('PIX', 'CREDIT_CARD', 'BANK_SLIP');

-- CreateEnum
CREATE TYPE "ImageEnum" AS ENUM ('banner', 'profile');

-- CreateEnum
CREATE TYPE "ChargebackOwnerEnum" AS ENUM ('seller', 'acquirer');

-- CreateEnum
CREATE TYPE "TaxPayerEnum" AS ENUM ('client', 'establishment');

-- CreateEnum
CREATE TYPE "AcquirerEnum" AS ENUM ('barte', 'marlin', 'sqala', 'zoop', 'pagBank');

-- CreateEnum
CREATE TYPE "CreditCardBrands" AS ENUM ('mastercard', 'visa', 'dinersClub', 'cabal', 'jcb', 'discover', 'banescard', 'aura', 'americanExpress', 'elo', 'hiperCard', 'hiper');

-- CreateEnum
CREATE TYPE "PixEnum" AS ENUM ('cpf', 'cnpj', 'email', 'phone');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "userType" "UserTypeEnum" NOT NULL DEFAULT 'seller',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "document" TEXT,
    "birthdate" TEXT,
    "phone" TEXT,
    "acquirer" "AcquirerEnum" NOT NULL DEFAULT 'marlin',
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
    "mfaSecret" TEXT,
    "ownerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "establishmentId" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Balance" (
    "id" TEXT NOT NULL,
    "totalAvailable" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "totalBlocked" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "establishmentId" TEXT,
    "userId" TEXT,

    CONSTRAINT "Balance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalAccounts" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" "ExternalAccountStatusEnum" NOT NULL DEFAULT 'active',
    "externalId" TEXT,
    "x_api_token" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "establishmentId" TEXT,

    CONSTRAINT "ExternalAccounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Address" (
    "id" TEXT NOT NULL,
    "ddd" TEXT,
    "phone" TEXT,
    "zipcode" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "neighborhood" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "complement" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "userId" TEXT,
    "clientId" TEXT,
    "establishmentId" TEXT,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Establishment" (
    "id" TEXT NOT NULL,
    "entityType" "EntityTypeEnum" NOT NULL,
    "fullName_SocialReason" TEXT NOT NULL,
    "cpf_cnpj" TEXT NOT NULL,
    "email" TEXT,
    "foundationDate" TEXT,
    "estimatedRevenue" TEXT,
    "observation" TEXT,
    "personalPhone" TEXT,
    "phone" TEXT,
    "planIdentifier" TEXT,
    "posQuantity" TEXT,
    "proof" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "cbkFixed" BOOLEAN NOT NULL DEFAULT true,
    "cbkGuarantee" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "taxTableId" TEXT,
    "ownerId" TEXT NOT NULL,

    CONSTRAINT "Establishment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BankAccount" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "BankAccTypeEnum" NOT NULL,
    "document" TEXT NOT NULL,
    "bank" TEXT NOT NULL,
    "bankDigit" TEXT,
    "agency" TEXT NOT NULL,
    "agencyDigit" TEXT,
    "number" TEXT NOT NULL,
    "pixType" "PixEnum",
    "pixKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "establishmentId" TEXT NOT NULL,

    CONSTRAINT "BankAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL,
    "status" "SaleStatusEnum" NOT NULL DEFAULT 'pending',
    "statusMessage" TEXT,
    "value" INTEGER NOT NULL DEFAULT 0,
    "baseValue" INTEGER NOT NULL DEFAULT 0,
    "paymentMethod" "PaymentMethodEnum" NOT NULL,
    "recipient" BOOLEAN NOT NULL DEFAULT false,
    "recipientName" TEXT,
    "recipient_cpf_cnpj" TEXT,
    "linkId" TEXT NOT NULL,
    "externalKey" TEXT,
    "productInfo" JSONB,
    "installments" INTEGER,
    "creditCardBrand" "CreditCardBrands",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "userId" TEXT NOT NULL,
    "subSellerId" TEXT,
    "establishmentId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "method" TEXT NOT NULL,
    "expirationDate" TEXT NOT NULL,
    "pixCode" TEXT,
    "pixQRCodeImage" TEXT,
    "externalId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "payload" JSONB,
    "saleId" TEXT NOT NULL,
    "userId" TEXT,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Link" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "orders" INTEGER NOT NULL DEFAULT 0,
    "installments" INTEGER NOT NULL DEFAULT 12,
    "status" "LinkStatusEnum" NOT NULL DEFAULT 'active',
    "expirationDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "creatorId" TEXT NOT NULL,
    "establishmentId" TEXT NOT NULL,
    "chargebackOwner" "ChargebackOwnerEnum" NOT NULL DEFAULT 'acquirer',
    "taxPayer" "TaxPayerEnum" NOT NULL DEFAULT 'client',

    CONSTRAINT "Link_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "cpf_cnpj" TEXT NOT NULL,
    "barteUuid" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "userId" TEXT NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditCard" (
    "id" TEXT NOT NULL,
    "holder" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "expiration" TEXT NOT NULL,
    "cvv" TEXT NOT NULL,
    "brand" "CreditCardBrands",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "externalId" TEXT,
    "clientId" TEXT NOT NULL,

    CONSTRAINT "CreditCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Abandonment" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientEmail" TEXT NOT NULL,
    "clientData" JSONB,
    "clientAddress" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "linkId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,

    CONSTRAINT "Abandonment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Image" (
    "id" TEXT NOT NULL,
    "type" "ImageEnum" NOT NULL DEFAULT 'banner',
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "filename" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "userId" TEXT NOT NULL,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxTable" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "acquirer" TEXT NOT NULL,
    "mastercard" TEXT[],
    "visa" TEXT[],
    "dinersClub" TEXT[],
    "cabal" TEXT[],
    "jcb" TEXT[],
    "discover" TEXT[],
    "banescard" TEXT[],
    "aura" TEXT[],
    "americanExpress" TEXT[],
    "elo" TEXT[],
    "hiperCard" TEXT[],
    "hiper" TEXT[],
    "baseTableId" TEXT,
    "isChargeBackTable" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TaxTable_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Balance_establishmentId_key" ON "Balance"("establishmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Balance_userId_key" ON "Balance"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalAccounts_type_key" ON "ExternalAccounts"("type");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalAccounts_externalId_key" ON "ExternalAccounts"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalAccounts_establishmentId_key" ON "ExternalAccounts"("establishmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Address_userId_key" ON "Address"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Address_clientId_key" ON "Address"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "Address_establishmentId_key" ON "Address"("establishmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Establishment_ownerId_key" ON "Establishment"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "BankAccount_establishmentId_key" ON "BankAccount"("establishmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_externalId_key" ON "Transaction"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "Client_barteUuid_key" ON "Client"("barteUuid");

-- CreateIndex
CREATE UNIQUE INDEX "CreditCard_number_key" ON "CreditCard"("number");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Balance" ADD CONSTRAINT "Balance_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExternalAccounts" ADD CONSTRAINT "ExternalAccounts_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BankAccount" ADD CONSTRAINT "BankAccount_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Link" ADD CONSTRAINT "Link_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "Establishment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreditCard" ADD CONSTRAINT "CreditCard_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
