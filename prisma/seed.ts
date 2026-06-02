import { PrismaClient, Role, AccountType, TransactionType, TransactionStatus, InvoiceStatus, BillStatus } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';
import { subMonths, startOfMonth, endOfMonth, addDays } from 'date-fns';

const adapter = new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' });
const prisma = new PrismaClient({ adapter } as never);

async function main() {
  console.log('Seeding database...');

  // Company
  const company = await prisma.company.create({
    data: {
      name: 'PT Demo Indonesia',
      taxId: '01.234.567.8-901.000',
      address: 'Jl. Sudirman No. 123, Jakarta Pusat, DKI Jakarta',
      fiscalYearStart: 1,
      currency: 'IDR',
    },
  });

  // Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin Sistem',
      email: 'admin@demo.com',
      password: hashedPassword,
      role: Role.ADMIN,
      companyId: company.id,
    },
  });

  await prisma.user.create({
    data: {
      name: 'CFO Keuangan',
      email: 'cfo@demo.com',
      password: hashedPassword,
      role: Role.CFO,
      companyId: company.id,
    },
  });

  await prisma.user.create({
    data: {
      name: 'Staff Akuntansi',
      email: 'staff@demo.com',
      password: hashedPassword,
      role: Role.STAFF,
      companyId: company.id,
    },
  });

  // Chart of Accounts
  const asetLancar = await prisma.account.create({
    data: { code: '1000', name: 'Aset Lancar', type: AccountType.ASSET, companyId: company.id, level: 1 },
  });
  const kas = await prisma.account.create({
    data: { code: '1100', name: 'Kas', type: AccountType.ASSET, parentId: asetLancar.id, companyId: company.id, level: 2 },
  });
  const bankBca = await prisma.account.create({
    data: { code: '1200', name: 'Bank BCA', type: AccountType.ASSET, parentId: asetLancar.id, companyId: company.id, level: 2 },
  });
  const piutang = await prisma.account.create({
    data: { code: '1300', name: 'Piutang Usaha', type: AccountType.ASSET, parentId: asetLancar.id, companyId: company.id, level: 2 },
  });
  await prisma.account.create({
    data: { code: '1400', name: 'Persediaan', type: AccountType.ASSET, parentId: asetLancar.id, companyId: company.id, level: 2 },
  });

  const asetTetap = await prisma.account.create({
    data: { code: '1500', name: 'Aset Tetap', type: AccountType.ASSET, companyId: company.id, level: 1 },
  });
  await prisma.account.create({
    data: { code: '1510', name: 'Peralatan', type: AccountType.ASSET, parentId: asetTetap.id, companyId: company.id, level: 2 },
  });
  await prisma.account.create({
    data: { code: '1520', name: 'Kendaraan', type: AccountType.ASSET, parentId: asetTetap.id, companyId: company.id, level: 2 },
  });

  const liabilitas = await prisma.account.create({
    data: { code: '2000', name: 'Liabilitas', type: AccountType.LIABILITY, companyId: company.id, level: 1 },
  });
  await prisma.account.create({
    data: { code: '2100', name: 'Utang Usaha', type: AccountType.LIABILITY, parentId: liabilitas.id, companyId: company.id, level: 2 },
  });
  await prisma.account.create({
    data: { code: '2200', name: 'Utang Bank', type: AccountType.LIABILITY, parentId: liabilitas.id, companyId: company.id, level: 2 },
  });

  const ekuitas = await prisma.account.create({
    data: { code: '3000', name: 'Ekuitas', type: AccountType.EQUITY, companyId: company.id, level: 1 },
  });
  await prisma.account.create({
    data: { code: '3100', name: 'Modal Disetor', type: AccountType.EQUITY, parentId: ekuitas.id, companyId: company.id, level: 2 },
  });
  await prisma.account.create({
    data: { code: '3200', name: 'Laba Ditahan', type: AccountType.EQUITY, parentId: ekuitas.id, companyId: company.id, level: 2 },
  });

  const pendapatan = await prisma.account.create({
    data: { code: '4000', name: 'Pendapatan', type: AccountType.INCOME, companyId: company.id, level: 1 },
  });
  const penjualanProduk = await prisma.account.create({
    data: { code: '4100', name: 'Penjualan Produk', type: AccountType.INCOME, parentId: pendapatan.id, companyId: company.id, level: 2 },
  });
  const penjualanJasa = await prisma.account.create({
    data: { code: '4200', name: 'Penjualan Jasa', type: AccountType.INCOME, parentId: pendapatan.id, companyId: company.id, level: 2 },
  });
  await prisma.account.create({
    data: { code: '4300', name: 'Pendapatan Lain', type: AccountType.INCOME, parentId: pendapatan.id, companyId: company.id, level: 2 },
  });

  const beban = await prisma.account.create({
    data: { code: '5000', name: 'Beban', type: AccountType.EXPENSE, companyId: company.id, level: 1 },
  });
  const bebanGaji = await prisma.account.create({
    data: { code: '5100', name: 'Beban Gaji', type: AccountType.EXPENSE, parentId: beban.id, companyId: company.id, level: 2 },
  });
  const bebanSewa = await prisma.account.create({
    data: { code: '5200', name: 'Beban Sewa', type: AccountType.EXPENSE, parentId: beban.id, companyId: company.id, level: 2 },
  });
  const bebanPemasaran = await prisma.account.create({
    data: { code: '5300', name: 'Beban Pemasaran', type: AccountType.EXPENSE, parentId: beban.id, companyId: company.id, level: 2 },
  });
  const bebanUtilitas = await prisma.account.create({
    data: { code: '5400', name: 'Beban Utilitas', type: AccountType.EXPENSE, parentId: beban.id, companyId: company.id, level: 2 },
  });
  const bebanLain = await prisma.account.create({
    data: { code: '5500', name: 'Beban Lain', type: AccountType.EXPENSE, parentId: beban.id, companyId: company.id, level: 2 },
  });

  // Categories
  const catPenjualanProduk = await prisma.category.create({
    data: { name: 'Penjualan Produk', type: TransactionType.INCOME, companyId: company.id },
  });
  const catPenjualanJasa = await prisma.category.create({
    data: { name: 'Penjualan Jasa', type: TransactionType.INCOME, companyId: company.id },
  });
  await prisma.category.create({
    data: { name: 'Pendapatan Bunga', type: TransactionType.INCOME, companyId: company.id },
  });
  await prisma.category.create({
    data: { name: 'Pendapatan Lain-lain', type: TransactionType.INCOME, companyId: company.id },
  });

  const catGaji = await prisma.category.create({
    data: { name: 'Gaji Karyawan', type: TransactionType.EXPENSE, companyId: company.id },
  });
  const catSewa = await prisma.category.create({
    data: { name: 'Sewa Gedung', type: TransactionType.EXPENSE, companyId: company.id },
  });
  const catPemasaran = await prisma.category.create({
    data: { name: 'Iklan & Promosi', type: TransactionType.EXPENSE, companyId: company.id },
  });
  const catUtilitas = await prisma.category.create({
    data: { name: 'Listrik & Air', type: TransactionType.EXPENSE, companyId: company.id },
  });
  await prisma.category.create({
    data: { name: 'Perlengkapan Kantor', type: TransactionType.EXPENSE, companyId: company.id },
  });
  await prisma.category.create({
    data: { name: 'Transportasi', type: TransactionType.EXPENSE, companyId: company.id },
  });

  // Departments
  const deptOperasional = await prisma.department.create({ data: { name: 'Operasional', companyId: company.id } });
  const deptKeuangan = await prisma.department.create({ data: { name: 'Keuangan', companyId: company.id } });
  const deptPemasaran = await prisma.department.create({ data: { name: 'Pemasaran', companyId: company.id } });
  await prisma.department.create({ data: { name: 'HRD', companyId: company.id } });
  await prisma.department.create({ data: { name: 'IT', companyId: company.id } });

  // Bank Accounts
  await prisma.bankAccount.create({
    data: {
      name: 'Rekening Utama BCA',
      bankName: 'Bank BCA',
      accountNumber: '1234567890',
      currency: 'IDR',
      currentBalance: 500000000,
      companyId: company.id,
    },
  });
  await prisma.bankAccount.create({
    data: {
      name: 'Rekening Mandiri',
      bankName: 'Bank Mandiri',
      accountNumber: '0987654321',
      currency: 'IDR',
      currentBalance: 250000000,
      companyId: company.id,
    },
  });

  // Sample Transactions - last 6 months
  const now = new Date();
  const incomeTransactions = [];
  const expenseTransactions = [];

  for (let i = 0; i < 6; i++) {
    const monthStart = startOfMonth(subMonths(now, i));

    // Income transactions
    incomeTransactions.push(
      { date: addDays(monthStart, 2), amount: 45000000, accountId: penjualanProduk.id, categoryId: catPenjualanProduk.id, description: `Penjualan Produk Bulan ${i + 1}`, reference: `INV-${2026 - i}-${String(i + 1).padStart(3, '0')}` },
      { date: addDays(monthStart, 5), amount: 25000000, accountId: penjualanJasa.id, categoryId: catPenjualanJasa.id, description: `Penjualan Jasa Konsultasi`, reference: `INV-${2026 - i}-${String(i + 10).padStart(3, '0')}` },
      { date: addDays(monthStart, 10), amount: 35000000, accountId: penjualanProduk.id, categoryId: catPenjualanProduk.id, description: `Penjualan Produk Premium`, reference: `INV-${2026 - i}-${String(i + 20).padStart(3, '0')}` },
      { date: addDays(monthStart, 15), amount: 15000000, accountId: penjualanJasa.id, categoryId: catPenjualanJasa.id, description: `Jasa Implementasi Sistem`, reference: `INV-${2026 - i}-${String(i + 30).padStart(3, '0')}` },
    );

    // Expense transactions
    expenseTransactions.push(
      { date: addDays(monthStart, 1), amount: 30000000, accountId: bebanGaji.id, categoryId: catGaji.id, description: `Gaji Karyawan Bulan ${i + 1}`, reference: `EXP-${2026 - i}-${String(i + 1).padStart(3, '0')}` },
      { date: addDays(monthStart, 3), amount: 8000000, accountId: bebanSewa.id, categoryId: catSewa.id, description: `Sewa Kantor Bulan ${i + 1}`, reference: `EXP-${2026 - i}-${String(i + 10).padStart(3, '0')}` },
      { date: addDays(monthStart, 7), amount: 5000000, accountId: bebanPemasaran.id, categoryId: catPemasaran.id, description: `Biaya Iklan Digital`, reference: `EXP-${2026 - i}-${String(i + 20).padStart(3, '0')}` },
      { date: addDays(monthStart, 12), amount: 2000000, accountId: bebanUtilitas.id, categoryId: catUtilitas.id, description: `Tagihan Listrik & Air`, reference: `EXP-${2026 - i}-${String(i + 30).padStart(3, '0')}` },
      { date: addDays(monthStart, 20), amount: 1500000, accountId: bebanLain.id, categoryId: null, description: `Perlengkapan Kantor`, reference: `EXP-${2026 - i}-${String(i + 40).padStart(3, '0')}` },
    );
  }

  for (const t of incomeTransactions) {
    await prisma.transaction.create({
      data: {
        type: TransactionType.INCOME,
        date: t.date,
        amount: t.amount,
        accountId: t.accountId,
        categoryId: t.categoryId,
        reference: t.reference,
        description: t.description,
        status: TransactionStatus.CONFIRMED,
        createdById: adminUser.id,
        companyId: company.id,
      },
    });
  }

  for (const t of expenseTransactions) {
    await prisma.transaction.create({
      data: {
        type: TransactionType.EXPENSE,
        date: t.date,
        amount: t.amount,
        accountId: t.accountId,
        categoryId: t.categoryId,
        reference: t.reference,
        description: t.description,
        status: TransactionStatus.CONFIRMED,
        createdById: adminUser.id,
        companyId: company.id,
      },
    });
  }

  // Invoices
  const invoiceData = [
    { number: 'INV-2026-001', contactName: 'PT Maju Bersama', contactEmail: 'finance@majubersama.com', total: 45000000, status: InvoiceStatus.PAID, daysAgo: 60 },
    { number: 'INV-2026-002', contactName: 'CV Teknologi Nusantara', contactEmail: 'billing@teknologi.co.id', total: 25000000, status: InvoiceStatus.SENT, daysAgo: 30 },
    { number: 'INV-2026-003', contactName: 'PT Anugerah Abadi', contactEmail: 'keuangan@anugerah.com', total: 18000000, status: InvoiceStatus.OVERDUE, daysAgo: 45 },
    { number: 'INV-2026-004', contactName: 'CV Sumber Makmur', contactEmail: null, total: 32000000, status: InvoiceStatus.DRAFT, daysAgo: 5 },
    { number: 'INV-2026-005', contactName: 'PT Global Solusi', contactEmail: 'finance@globalsolusi.id', total: 55000000, status: InvoiceStatus.SENT, daysAgo: 15 },
  ];

  for (const inv of invoiceData) {
    const issueDate = subMonths(now, 0);
    issueDate.setDate(issueDate.getDate() - inv.daysAgo);
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 30);

    await prisma.invoice.create({
      data: {
        number: inv.number,
        contactName: inv.contactName,
        contactEmail: inv.contactEmail,
        issueDate,
        dueDate,
        total: inv.total,
        status: inv.status,
        companyId: company.id,
        items: JSON.stringify([
          { description: 'Layanan Profesional', qty: 1, price: inv.total, total: inv.total },
        ]),
      },
    });
  }

  // Bills
  const billData = [
    { number: 'BILL-2026-001', vendorName: 'PT PLN (Persero)', total: 2500000, status: BillStatus.PAID, daysAgo: 30 },
    { number: 'BILL-2026-002', vendorName: 'CV Suplai Kantor', total: 1800000, status: BillStatus.RECEIVED, daysAgo: 15 },
    { number: 'BILL-2026-003', vendorName: 'PT Telkom Indonesia', total: 800000, status: BillStatus.OVERDUE, daysAgo: 40 },
    { number: 'BILL-2026-004', vendorName: 'PT Asuransi Umum', total: 5000000, status: BillStatus.DRAFT, daysAgo: 5 },
    { number: 'BILL-2026-005', vendorName: 'CV Cleaning Service', total: 3000000, status: BillStatus.RECEIVED, daysAgo: 10 },
  ];

  for (const bill of billData) {
    const issueDate = new Date(now);
    issueDate.setDate(issueDate.getDate() - bill.daysAgo);
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 30);

    await prisma.bill.create({
      data: {
        number: bill.number,
        vendorName: bill.vendorName,
        issueDate,
        dueDate,
        total: bill.total,
        status: bill.status,
        companyId: company.id,
        items: JSON.stringify([
          { description: 'Tagihan Layanan', qty: 1, price: bill.total, total: bill.total },
        ]),
      },
    });
  }

  // Budgets
  const budgetYear = new Date().getFullYear();
  const budgetAccounts = [
    { account: bebanGaji, dept: deptOperasional, amount: 360000000 },
    { account: bebanSewa, dept: deptOperasional, amount: 96000000 },
    { account: bebanPemasaran, dept: deptPemasaran, amount: 60000000 },
    { account: bebanUtilitas, dept: deptKeuangan, amount: 24000000 },
    { account: bebanLain, dept: deptOperasional, amount: 18000000 },
  ];

  for (const b of budgetAccounts) {
    await prisma.budget.create({
      data: {
        accountId: b.account.id,
        departmentId: b.dept.id,
        periodStart: new Date(`${budgetYear}-01-01`),
        periodEnd: new Date(`${budgetYear}-12-31`),
        amount: b.amount,
        companyId: company.id,
      },
    });
  }

  // Notifications
  await prisma.notification.create({
    data: {
      userId: adminUser.id,
      title: 'Invoice Jatuh Tempo',
      message: 'INV-2026-003 dari PT Anugerah Abadi sudah melewati tanggal jatuh tempo.',
      type: 'warning',
      companyId: company.id,
    },
  });
  await prisma.notification.create({
    data: {
      userId: adminUser.id,
      title: 'Anggaran Hampir Habis',
      message: 'Anggaran Beban Pemasaran sudah mencapai 85% dari total anggaran.',
      type: 'alert',
      companyId: company.id,
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
