-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'EDITOR', 'VIEWER');

-- CreateEnum
CREATE TYPE "InvestmentStatus" AS ENUM ('PROSPECT', 'ACTIVE', 'EXITED', 'WRITTEN_OFF');

-- CreateEnum
CREATE TYPE "InvestmentVehicle" AS ENUM ('DIRECT', 'FUND', 'SPV', 'JOINT_VENTURE', 'OTHER');

-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('EQUITY', 'DEBT', 'REAL_ESTATE', 'NATURAL_CAPITAL', 'CARBON_CREDIT', 'CASH', 'OTHER');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('HELD', 'PENDING', 'DISPOSED', 'IMPAIRED');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('CAPITAL_CALL', 'CONTRIBUTION', 'INCOME', 'EXPENSE', 'MANAGEMENT_FEE', 'TAX', 'TRANSFER', 'OTHER');

-- CreateEnum
CREATE TYPE "TransactionDirection" AS ENUM ('INFLOW', 'OUTFLOW');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'CLEARED', 'RECONCILED', 'VOID');

-- CreateEnum
CREATE TYPE "DistributionType" AS ENUM ('DIVIDEND', 'INTEREST', 'RETURN_OF_CAPITAL', 'CAPITAL_GAIN', 'OTHER');

-- CreateEnum
CREATE TYPE "DistributionStatus" AS ENUM ('DECLARED', 'APPROVED', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FilingKind" AS ENUM ('TAX_RETURN', 'REGULATORY', 'ANNUAL_REPORT', 'KYC', 'AUDIT', 'OTHER');

-- CreateEnum
CREATE TYPE "FilingStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'SUBMITTED', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "role" "Role" NOT NULL DEFAULT 'VIEWER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OtpCode" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Investment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "vehicle" "InvestmentVehicle" NOT NULL DEFAULT 'DIRECT',
    "status" "InvestmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "committedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "investedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "ownershipPct" DECIMAL(7,4),
    "jurisdiction" TEXT,
    "inceptionDate" TIMESTAMP(3),
    "exitDate" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Investment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "investmentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AssetType" NOT NULL DEFAULT 'EQUITY',
    "status" "AssetStatus" NOT NULL DEFAULT 'HELD',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "quantity" DECIMAL(18,4),
    "costBasis" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "valuation" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "valuationDate" TIMESTAMP(3),
    "location" TEXT,
    "identifier" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "investmentId" TEXT,
    "assetId" TEXT,
    "type" "TransactionType" NOT NULL DEFAULT 'OTHER',
    "direction" "TransactionDirection" NOT NULL DEFAULT 'OUTFLOW',
    "status" "TransactionStatus" NOT NULL DEFAULT 'CLEARED',
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "counterparty" TEXT,
    "category" TEXT,
    "reference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Distribution" (
    "id" TEXT NOT NULL,
    "investmentId" TEXT NOT NULL,
    "type" "DistributionType" NOT NULL DEFAULT 'DIVIDEND',
    "status" "DistributionStatus" NOT NULL DEFAULT 'DECLARED',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "grossAmount" DECIMAL(18,2) NOT NULL,
    "withholdingTax" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "netAmount" DECIMAL(18,2) NOT NULL,
    "recipient" TEXT,
    "periodLabel" TEXT,
    "declaredAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "reference" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Distribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Filing" (
    "id" TEXT NOT NULL,
    "investmentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" "FilingKind" NOT NULL DEFAULT 'REGULATORY',
    "status" "FilingStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "authority" TEXT,
    "jurisdiction" TEXT,
    "periodStart" TIMESTAMP(3),
    "periodEnd" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "filedAt" TIMESTAMP(3),
    "reference" TEXT,
    "documentUrl" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Filing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "OtpCode_email_createdAt_idx" ON "OtpCode"("email", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "Investment_status_idx" ON "Investment"("status");

-- CreateIndex
CREATE INDEX "Investment_name_idx" ON "Investment"("name");

-- CreateIndex
CREATE INDEX "Asset_investmentId_idx" ON "Asset"("investmentId");

-- CreateIndex
CREATE INDEX "Asset_type_idx" ON "Asset"("type");

-- CreateIndex
CREATE INDEX "Transaction_investmentId_idx" ON "Transaction"("investmentId");

-- CreateIndex
CREATE INDEX "Transaction_assetId_idx" ON "Transaction"("assetId");

-- CreateIndex
CREATE INDEX "Transaction_occurredAt_idx" ON "Transaction"("occurredAt");

-- CreateIndex
CREATE INDEX "Distribution_investmentId_idx" ON "Distribution"("investmentId");

-- CreateIndex
CREATE INDEX "Distribution_status_idx" ON "Distribution"("status");

-- CreateIndex
CREATE INDEX "Distribution_paidAt_idx" ON "Distribution"("paidAt");

-- CreateIndex
CREATE INDEX "Filing_investmentId_idx" ON "Filing"("investmentId");

-- CreateIndex
CREATE INDEX "Filing_status_idx" ON "Filing"("status");

-- CreateIndex
CREATE INDEX "Filing_dueDate_idx" ON "Filing"("dueDate");

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_investmentId_fkey" FOREIGN KEY ("investmentId") REFERENCES "Investment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_investmentId_fkey" FOREIGN KEY ("investmentId") REFERENCES "Investment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Distribution" ADD CONSTRAINT "Distribution_investmentId_fkey" FOREIGN KEY ("investmentId") REFERENCES "Investment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Filing" ADD CONSTRAINT "Filing_investmentId_fkey" FOREIGN KEY ("investmentId") REFERENCES "Investment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
