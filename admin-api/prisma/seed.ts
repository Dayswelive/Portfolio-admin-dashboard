/* eslint-disable no-console */
import {
  AssetStatus,
  AssetType,
  DistributionStatus,
  DistributionType,
  FilingKind,
  FilingStatus,
  InvestmentStatus,
  InvestmentVehicle,
  PrismaClient,
  Role,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";

const prisma = new PrismaClient();

/** Deterministic dates so repeated seeds produce comparable charts. */
const monthsAgo = (n: number, day = 15) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - n);
  d.setUTCDate(day);
  return d;
};
const daysFromNow = (n: number) => new Date(Date.now() + n * 86_400_000);

async function main() {
  const adminEmails = (
    process.env.BOOTSTRAP_ADMIN_EMAILS ?? "suryanshdev09@gmail.com"
  )
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  for (const email of adminEmails) {
    await prisma.user.upsert({
      where: { email },
      update: { role: Role.ADMIN, isActive: true },
      create: { email, role: Role.ADMIN, name: "Admin" },
    });
  }
  await prisma.user.upsert({
    where: { email: "analyst@example.com" },
    update: {},
    create: {
      email: "analyst@example.com",
      name: "Read-only Analyst",
      role: Role.VIEWER,
    },
  });
  console.log(
    `Users ready: ${[...adminEmails, "analyst@example.com"].join(", ")}`,
  );

  // Idempotent: wipe domain data (cascades handle the children) and rebuild.
  await prisma.transaction.deleteMany();
  await prisma.investment.deleteMany();

  const andes = await prisma.investment.create({
    data: {
      name: "Andes Reforestation SPV",
      vehicle: InvestmentVehicle.SPV,
      status: InvestmentStatus.ACTIVE,
      currency: "USD",
      committedAmount: 2_500_000,
      investedAmount: 1_850_000,
      ownershipPct: 32.5,
      jurisdiction: "Peru",
      inceptionDate: monthsAgo(26, 1),
      notes: "Native species reforestation across three concessions in Cusco.",
    },
  });

  const coastal = await prisma.investment.create({
    data: {
      name: "Coastal Wetlands Fund II",
      vehicle: InvestmentVehicle.FUND,
      status: InvestmentStatus.ACTIVE,
      currency: "EUR",
      committedAmount: 5_000_000,
      investedAmount: 3_200_000,
      ownershipPct: 8.75,
      jurisdiction: "Netherlands",
      inceptionDate: monthsAgo(18, 1),
      notes: "Blue carbon fund, quarterly capital calls.",
    },
  });

  const solar = await prisma.investment.create({
    data: {
      name: "Sierra Solar Direct",
      vehicle: InvestmentVehicle.DIRECT,
      status: InvestmentStatus.EXITED,
      currency: "USD",
      committedAmount: 900_000,
      investedAmount: 900_000,
      ownershipPct: 100,
      jurisdiction: "Spain",
      inceptionDate: monthsAgo(40, 1),
      exitDate: monthsAgo(3, 20),
      notes: "Exited to a strategic buyer at 1.6x.",
    },
  });

  const pipeline = await prisma.investment.create({
    data: {
      name: "Mangrove Restoration JV",
      vehicle: InvestmentVehicle.JOINT_VENTURE,
      status: InvestmentStatus.PROSPECT,
      currency: "USD",
      committedAmount: 1_200_000,
      investedAmount: 0,
      jurisdiction: "Indonesia",
      notes: "Term sheet under negotiation. Diligence pack pending.",
    },
  });

  const assets = await Promise.all([
    prisma.asset.create({
      data: {
        investmentId: andes.id,
        name: "Cusco Concession Block A",
        type: AssetType.NATURAL_CAPITAL,
        status: AssetStatus.HELD,
        currency: "USD",
        quantity: 1_240,
        costBasis: 780_000,
        valuation: 1_050_000,
        valuationDate: monthsAgo(2, 28),
        location: "Cusco, Peru",
        identifier: "CUS-BLK-A",
      },
    }),
    prisma.asset.create({
      data: {
        investmentId: andes.id,
        name: "Verified Carbon Units 2024 vintage",
        type: AssetType.CARBON_CREDIT,
        status: AssetStatus.HELD,
        currency: "USD",
        quantity: 42_000,
        costBasis: 336_000,
        valuation: 504_000,
        valuationDate: monthsAgo(1, 28),
        identifier: "VCU-2024-AND",
      },
    }),
    prisma.asset.create({
      data: {
        investmentId: coastal.id,
        name: "Fund II LP Interest",
        type: AssetType.EQUITY,
        status: AssetStatus.HELD,
        currency: "EUR",
        quantity: 1,
        costBasis: 3_200_000,
        valuation: 3_640_000,
        valuationDate: monthsAgo(1, 28),
        identifier: "CWF2-LP-014",
      },
    }),
    prisma.asset.create({
      data: {
        investmentId: coastal.id,
        name: "Zeeland Tidal Marsh Parcel",
        type: AssetType.REAL_ESTATE,
        status: AssetStatus.HELD,
        currency: "EUR",
        costBasis: 410_000,
        valuation: 455_000,
        valuationDate: monthsAgo(4, 28),
        location: "Zeeland, NL",
      },
    }),
    prisma.asset.create({
      data: {
        investmentId: solar.id,
        name: "Sierra Solar Holdco shares",
        type: AssetType.EQUITY,
        status: AssetStatus.DISPOSED,
        currency: "USD",
        quantity: 900_000,
        costBasis: 900_000,
        valuation: 0,
        valuationDate: monthsAgo(3, 20),
      },
    }),
  ]);

  const [blockA, vcu, lpInterest] = assets;

  await prisma.transaction.createMany({
    data: [
      {
        investmentId: andes.id,
        assetId: blockA.id,
        type: TransactionType.CONTRIBUTION,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 450_000,
        currency: "USD",
        occurredAt: monthsAgo(11, 8),
        description: "Tranche 3 land acquisition",
        counterparty: "Andes Land Trust",
        category: "Capital deployment",
        reference: "WIRE-88213",
      },
      {
        investmentId: andes.id,
        type: TransactionType.EXPENSE,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 38_500,
        currency: "USD",
        occurredAt: monthsAgo(9, 3),
        description: "MRV verification fees",
        counterparty: "Verra",
        category: "Verification",
      },
      {
        investmentId: andes.id,
        assetId: vcu.id,
        type: TransactionType.INCOME,
        direction: TransactionDirection.INFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 186_000,
        currency: "USD",
        occurredAt: monthsAgo(7, 22),
        description: "Sale of 15,000 VCUs",
        counterparty: "Nordic Offset AB",
        category: "Carbon revenue",
        reference: "INV-2291",
      },
      {
        investmentId: coastal.id,
        type: TransactionType.CAPITAL_CALL,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 800_000,
        currency: "EUR",
        occurredAt: monthsAgo(6, 12),
        description: "Capital call #7",
        counterparty: "Coastal Wetlands GP",
        category: "Capital deployment",
        reference: "CC-007",
      },
      {
        investmentId: coastal.id,
        type: TransactionType.MANAGEMENT_FEE,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.CLEARED,
        amount: 48_000,
        currency: "EUR",
        occurredAt: monthsAgo(5, 1),
        description: "Annual management fee 1.5%",
        counterparty: "Coastal Wetlands GP",
        category: "Fees",
      },
      {
        investmentId: coastal.id,
        assetId: lpInterest.id,
        type: TransactionType.INCOME,
        direction: TransactionDirection.INFLOW,
        status: TransactionStatus.CLEARED,
        amount: 122_000,
        currency: "EUR",
        occurredAt: monthsAgo(4, 18),
        description: "Q2 income allocation",
        category: "Fund income",
      },
      {
        investmentId: solar.id,
        type: TransactionType.TRANSFER,
        direction: TransactionDirection.INFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 1_440_000,
        currency: "USD",
        occurredAt: monthsAgo(3, 20),
        description: "Exit proceeds",
        counterparty: "Iberdrola Renovables",
        category: "Exit",
        reference: "SPA-2025-11",
      },
      {
        investmentId: solar.id,
        type: TransactionType.TAX,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.RECONCILED,
        amount: 96_000,
        currency: "USD",
        occurredAt: monthsAgo(2, 10),
        description: "Capital gains tax provision",
        counterparty: "Agencia Tributaria",
        category: "Tax",
      },
      {
        investmentId: andes.id,
        type: TransactionType.EXPENSE,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.CLEARED,
        amount: 21_400,
        currency: "USD",
        occurredAt: monthsAgo(1, 9),
        description: "Community stewardship payments",
        category: "Operations",
      },
      {
        investmentId: pipeline.id,
        type: TransactionType.EXPENSE,
        direction: TransactionDirection.OUTFLOW,
        status: TransactionStatus.PENDING,
        amount: 14_800,
        currency: "USD",
        occurredAt: monthsAgo(0, 4),
        description: "Legal diligence retainer",
        counterparty: "Baker & Co",
        category: "Deal costs",
      },
    ],
  });

  await prisma.distribution.createMany({
    data: [
      {
        investmentId: andes.id,
        type: DistributionType.DIVIDEND,
        status: DistributionStatus.PAID,
        currency: "USD",
        grossAmount: 120_000,
        withholdingTax: 12_000,
        netAmount: 108_000,
        recipient: "Nature Services Holdings",
        periodLabel: "FY24 H2",
        declaredAt: monthsAgo(6, 1),
        paidAt: monthsAgo(5, 14),
        reference: "DIST-AND-004",
      },
      {
        investmentId: coastal.id,
        type: DistributionType.INTEREST,
        status: DistributionStatus.PAID,
        currency: "EUR",
        grossAmount: 64_500,
        withholdingTax: 9_675,
        netAmount: 54_825,
        recipient: "Nature Services Holdings",
        periodLabel: "Q1",
        declaredAt: monthsAgo(4, 1),
        paidAt: monthsAgo(3, 8),
      },
      {
        investmentId: solar.id,
        type: DistributionType.CAPITAL_GAIN,
        status: DistributionStatus.PAID,
        currency: "USD",
        grossAmount: 540_000,
        withholdingTax: 81_000,
        netAmount: 459_000,
        recipient: "Nature Services Holdings",
        periodLabel: "Exit",
        declaredAt: monthsAgo(3, 21),
        paidAt: monthsAgo(2, 28),
        reference: "DIST-SOL-EXIT",
      },
      {
        investmentId: coastal.id,
        type: DistributionType.RETURN_OF_CAPITAL,
        status: DistributionStatus.APPROVED,
        currency: "EUR",
        grossAmount: 250_000,
        withholdingTax: 0,
        netAmount: 250_000,
        recipient: "Nature Services Holdings",
        periodLabel: "Q3",
        declaredAt: monthsAgo(0, 2),
        notes: "Payment instruction sent, awaiting settlement.",
      },
      {
        investmentId: andes.id,
        type: DistributionType.DIVIDEND,
        status: DistributionStatus.DECLARED,
        currency: "USD",
        grossAmount: 95_000,
        withholdingTax: 9_500,
        netAmount: 85_500,
        periodLabel: "FY25 H1",
        declaredAt: monthsAgo(0, 6),
      },
    ],
  });

  await prisma.filing.createMany({
    data: [
      {
        investmentId: andes.id,
        title: "SPV annual corporate tax return",
        kind: FilingKind.TAX_RETURN,
        status: FilingStatus.IN_PROGRESS,
        authority: "SUNAT",
        jurisdiction: "Peru",
        periodStart: monthsAgo(14, 1),
        periodEnd: monthsAgo(2, 28),
        dueDate: daysFromNow(21),
        reference: "PE-CIT-2025",
      },
      {
        investmentId: andes.id,
        title: "Carbon registry issuance report",
        kind: FilingKind.REGULATORY,
        status: FilingStatus.SUBMITTED,
        authority: "Verra",
        jurisdiction: "International",
        dueDate: monthsAgo(1, 20),
        filedAt: monthsAgo(1, 18),
        documentUrl: "https://registry.verra.org/app/projectDetail/VCS/0000",
      },
      {
        investmentId: coastal.id,
        title: "AIFMD Annex IV reporting",
        kind: FilingKind.REGULATORY,
        status: FilingStatus.NOT_STARTED,
        authority: "AFM",
        jurisdiction: "Netherlands",
        dueDate: daysFromNow(9),
      },
      {
        investmentId: coastal.id,
        title: "LP KYC refresh",
        kind: FilingKind.KYC,
        status: FilingStatus.ACCEPTED,
        authority: "Coastal Wetlands GP",
        dueDate: monthsAgo(2, 1),
        filedAt: monthsAgo(2, 3),
      },
      {
        investmentId: solar.id,
        title: "Post-exit capital gains declaration",
        kind: FilingKind.TAX_RETURN,
        status: FilingStatus.NOT_STARTED,
        authority: "Agencia Tributaria",
        jurisdiction: "Spain",
        periodStart: monthsAgo(12, 1),
        periodEnd: monthsAgo(3, 20),
        dueDate: daysFromNow(45),
      },
      {
        investmentId: andes.id,
        title: "FY24 statutory audit",
        kind: FilingKind.AUDIT,
        status: FilingStatus.IN_PROGRESS,
        authority: "BDO Peru",
        jurisdiction: "Peru",
        dueDate: daysFromNow(-6),
        notes: "Past due. Auditor waiting on the valuation memo.",
      },
    ],
  });

  const counts = {
    investments: await prisma.investment.count(),
    assets: await prisma.asset.count(),
    transactions: await prisma.transaction.count(),
    distributions: await prisma.distribution.count(),
    filings: await prisma.filing.count(),
  };
  console.log("Seed complete:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
