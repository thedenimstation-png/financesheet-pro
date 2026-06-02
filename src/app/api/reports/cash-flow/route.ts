import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const { searchParams } = new URL(request.url);
    const months = parseInt(searchParams.get('months') || '6');

    const now = new Date();
    const data = [];

    for (let i = months - 1; i >= 0; i--) {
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

      const inflow = income._sum.amount || 0;
      const outflow = expense._sum.amount || 0;

      data.push({
        month: format(monthDate, 'MMM yyyy'),
        inflow,
        outflow,
        netCashFlow: inflow - outflow,
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
