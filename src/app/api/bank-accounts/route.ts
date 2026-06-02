import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const companyId = (session.user as { companyId: string }).companyId;

    const bankAccounts = await prisma.bankAccount.findMany({
      where: { companyId },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(bankAccounts);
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
    const bankAccount = await prisma.bankAccount.create({
      data: {
        name: body.name,
        bankName: body.bankName,
        accountNumber: body.accountNumber,
        currency: body.currency || 'IDR',
        currentBalance: parseFloat(body.currentBalance || '0'),
        companyId,
      },
    });

    return NextResponse.json(bankAccount, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
