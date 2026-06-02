import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);
    const prevMonthStart = startOfMonth(subMonths(now, 1));
    const prevMonthEnd = endOfMonth(subMonths(now, 1));

    // Current month
    const currentIncome = await prisma.transaction.aggregate({
      where: { companyId, type: 'INCOME', status: 'CONFIRMED', date: { gte: currentMonthStart, lte: currentMonthEnd } },
      _sum: { amount: true },
    });
    const currentExpense = await prisma.transaction.aggregate({
      where: { companyId, type: 'EXPENSE', status: 'CONFIRMED', date: { gte: currentMonthStart, lte: currentMonthEnd } },
      _sum: { amount: true },
    });

    // Previous month
    const prevIncome = await prisma.transaction.aggregate({
      where: { companyId, type: 'INCOME', status: 'CONFIRMED', date: { gte: prevMonthStart, lte: prevMonthEnd } },
      _sum: { amount: true },
    });
    const prevExpense = await prisma.transaction.aggregate({
      where: { companyId, type: 'EXPENSE', status: 'CONFIRMED', date: { gte: prevMonthStart, lte: prevMonthEnd } },
      _sum: { amount: true },
    });

    const totalIncome = currentIncome._sum.amount || 0;
    const totalExpense = currentExpense._sum.amount || 0;
    const prevTotalIncome = prevIncome._sum.amount || 0;
    const prevTotalExpense = prevExpense._sum.amount || 0;

    const netProfit = totalIncome - totalExpense;
    const prevNetProfit = prevTotalIncome - prevTotalExpense;

    // Bank total
    const bankAccounts = await prisma.bankAccount.aggregate({
      where: { companyId },
      _sum: { currentBalance: true },
    });
    const cashFlow = bankAccounts._sum.currentBalance || 0;

    // 6 months chart data
    const chartData = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const income = await prisma.transaction.aggregate({
        where: { companyId, type: 'INCOME', status: 'CONFIRMED', date: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
      });
      const expense = await prisma.transaction.aggregate({
        where: { companyId, type: 'EXPENSE', status: 'CONFIRMED', date: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
      });

      chartData.push({
        month: format(monthDate, 'MMM yyyy'),
        pemasukan: income._sum.amount || 0,
        pengeluaran: expense._sum.amount || 0,
      });
    }

    // Category expense data (top 5)
    const categoryExpenses = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { companyId, type: 'EXPENSE', status: 'CONFIRMED', date: { gte: currentMonthStart } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 5,
    });

    const categoryData = await Promise.all(
      categoryExpenses.map(async (ce) => {
        const category = ce.categoryId
          ? await prisma.category.findUnique({ where: { id: ce.categoryId } })
          : null;
        return {
          name: category?.name || 'Lainnya',
          value: ce._sum.amount || 0,
        };
      })
    );

    // Budget progress
    const currentYear = now.getFullYear();
    const budgets = await prisma.budget.findMany({
      where: {
        companyId,
        periodStart: { lte: now },
        periodEnd: { gte: now },
      },
      include: { department: true, account: true },
    });

    const budgetProgress = await Promise.all(
      budgets.map(async (b) => {
        const actual = await prisma.transaction.aggregate({
          where: {
            companyId,
            type: 'EXPENSE',
            status: 'CONFIRMED',
            accountId: b.accountId,
            date: { gte: b.periodStart, lte: b.periodEnd },
          },
          _sum: { amount: true },
        });
        const actualAmount = actual._sum.amount || 0;
        return {
          department: b.department?.name || b.account.name,
          budgeted: b.amount,
          actual: actualAmount,
          percentage: b.amount > 0 ? Math.min(Math.round((actualAmount / b.amount) * 100), 100) : 0,
        };
      })
    );

    // Recent transactions
    const recentTransactions = await prisma.transaction.findMany({
      where: { companyId },
      include: { account: true, category: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Overdue invoices
    const overdueInvoices = await prisma.invoice.findMany({
      where: { companyId, status: { in: ['OVERDUE', 'SENT'] }, dueDate: { lt: now } },
      orderBy: { dueDate: 'asc' },
      take: 5,
    });

    const calcChange = (current: number, prev: number) => {
      if (prev === 0) return 0;
      return Math.round(((current - prev) / prev) * 100);
    };

    return NextResponse.json({
      stats: {
        totalIncome,
        totalExpense,
        netProfit,
        cashFlow,
        incomeChange: calcChange(totalIncome, prevTotalIncome),
        expenseChange: calcChange(totalExpense, prevTotalExpense),
        profitChange: calcChange(netProfit, prevNetProfit),
        cashFlowChange: 0,
      },
      chartData,
      categoryData,
      budgetProgress: budgetProgress.slice(0, 5),
      recentTransactions,
      overdueInvoices,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
