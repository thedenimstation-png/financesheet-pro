export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'CFO' | 'STAFF' | 'MANAGER_DEPT' | 'VIEW_ONLY';
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';
export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type BillStatus = 'DRAFT' | 'RECEIVED' | 'PAID' | 'OVERDUE';

export interface Company {
  id: string;
  name: string;
  taxId?: string;
  address?: string;
  fiscalYearStart: number;
  currency: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  companyId: string;
  company?: Company;
  createdAt: string;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId?: string;
  parent?: Account;
  children?: Account[];
  companyId: string;
  isActive: boolean;
  level: number;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  companyId: string;
}

export interface Department {
  id: string;
  name: string;
  companyId: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  amount: number;
  accountId: string;
  account?: Account;
  categoryId?: string;
  category?: Category;
  reference?: string;
  description?: string;
  status: TransactionStatus;
  attachmentUrl?: string;
  createdById: string;
  createdBy?: User;
  companyId: string;
  vendorName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  accountId: string;
  account?: Account;
  departmentId?: string;
  department?: Department;
  periodStart: string;
  periodEnd: string;
  amount: number;
  version: number;
  companyId: string;
  createdAt: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  contactName: string;
  contactEmail?: string;
  issueDate: string;
  dueDate: string;
  total: number;
  status: InvoiceStatus;
  companyId: string;
  items: InvoiceItem[];
  createdAt: string;
}

export interface BillItem {
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Bill {
  id: string;
  number: string;
  vendorName: string;
  issueDate: string;
  dueDate: string;
  total: number;
  status: BillStatus;
  companyId: string;
  items: BillItem[];
  createdAt: string;
}

export interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  currency: string;
  currentBalance: number;
  companyId: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  user?: User;
  entityType: string;
  entityId: string;
  action: string;
  oldValue?: string;
  description?: string;
  timestamp: string;
  companyId: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  cashFlow: number;
  incomeChange: number;
  expenseChange: number;
  profitChange: number;
  cashFlowChange: number;
}

export interface ChartData {
  month: string;
  pemasukan: number;
  pengeluaran: number;
}

export interface CategoryExpenseData {
  name: string;
  value: number;
}

export interface BudgetProgress {
  department: string;
  budgeted: number;
  actual: number;
  percentage: number;
}
