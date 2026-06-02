import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const budgets = await prisma.budget.findMany({
      where: { companyId },
      include: { account: true, department: true },
      orderBy: { periodStart: 'desc' },
    });

    return NextResponse.json(budgets);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const body = await request.json();
    const budget = await prisma.budget.create({
      data: {
        accountId: body.accountId,
        departmentId: body.departmentId || null,
        periodStart: new Date(body.periodStart),
        periodEnd: new Date(body.periodEnd),
        amount: parseFloat(body.amount),
        version: body.version || 1,
        companyId,
      },
      include: { account: true, department: true },
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
