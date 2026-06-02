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
    const status = searchParams.get('status');

    const bills = await prisma.bill.findMany({
      where: { companyId, ...(status ? { status: status as 'DRAFT' | 'RECEIVED' | 'PAID' | 'OVERDUE' } : {}) },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(bills.map(b => ({ ...b, items: JSON.parse(b.items || '[]') })));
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
    const bill = await prisma.bill.create({
      data: {
        number: body.number,
        vendorName: body.vendorName,
        issueDate: new Date(body.issueDate),
        dueDate: new Date(body.dueDate),
        total: parseFloat(body.total),
        status: body.status || 'DRAFT',
        items: JSON.stringify(body.items || []),
        companyId,
      },
    });

    return NextResponse.json({ ...bill, items: JSON.parse(bill.items) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
