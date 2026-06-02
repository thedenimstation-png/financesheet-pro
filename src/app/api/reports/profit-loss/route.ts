import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());

    const dateFrom = new Date(year, 0, 1);
    const dateTo = new Date(year, 11, 31);

    const incomeTransactions = await prisma.transaction.findMany({
      where: { companyId, type: 'INCOME', status: 'CONFIRMED', date: { gte: dateFrom, lte: dateTo } },
      include: { account: true, category: true },
    });

    const expenseTransactions = await prisma.transaction.findMany({
      where: { companyId, type: 'EXPENSE', status: 'CONFIRMED', date: { gte: dateFrom, lte: dateTo } },
      include: { account: true, category: true },
    });

    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

    // Group by category
    const incomeByCategory: Record<string, number> = {};
    incomeTransactions.forEach((t) => {
      const key = t.category?.name || 'Pendapatan Lainnya';
      incomeByCategory[key] = (incomeByCategory[key] || 0) + t.amount;
    });

    const expenseByCategory: Record<string, number> = {};
    expenseTransactions.forEach((t) => {
      const key = t.category?.name || 'Beban Lainnya';
      expenseByCategory[key] = (expenseByCategory[key] || 0) + t.amount;
    });

    return NextResponse.json({
      year,
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      incomeByCategory: Object.entries(incomeByCategory).map(([name, amount]) => ({ name, amount })),
      expenseByCategory: Object.entries(expenseByCategory).map(([name, amount]) => ({ name, amount })),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
