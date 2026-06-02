import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const accounts = await prisma.account.findMany({
      where: { companyId, isActive: true },
      include: {
        transactions: {
          where: { status: 'CONFIRMED' },
          select: { amount: true, type: true },
        },
      },
      orderBy: { code: 'asc' },
    });

    const bankAccounts = await prisma.bankAccount.findMany({ where: { companyId } });

    const assets = accounts.filter(a => a.type === 'ASSET');
    const liabilities = accounts.filter(a => a.type === 'LIABILITY');
    const equity = accounts.filter(a => a.type === 'EQUITY');

    const bankTotal = bankAccounts.reduce((sum, b) => sum + b.currentBalance, 0);

    return NextResponse.json({
      assets: assets.map(a => ({
        code: a.code,
        name: a.name,
        balance: a.transactions.reduce((sum, t) => sum + (t.type === 'INCOME' ? t.amount : -t.amount), 0),
      })),
      liabilities: liabilities.map(a => ({
        code: a.code,
        name: a.name,
        balance: a.transactions.reduce((sum, t) => sum + t.amount, 0),
      })),
      equity: equity.map(a => ({
        code: a.code,
        name: a.name,
        balance: a.transactions.reduce((sum, t) => sum + t.amount, 0),
      })),
      bankTotal,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
