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

    const invoices = await prisma.invoice.findMany({
      where: { companyId, ...(status ? { status: status as 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED' } : {}) },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(invoices.map(inv => ({
      ...inv,
      items: JSON.parse(inv.items || '[]'),
    })));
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
    const invoice = await prisma.invoice.create({
      data: {
        number: body.number,
        contactName: body.contactName,
        contactEmail: body.contactEmail,
        issueDate: new Date(body.issueDate),
        dueDate: new Date(body.dueDate),
        total: parseFloat(body.total),
        status: body.status || 'DRAFT',
        items: JSON.stringify(body.items || []),
        companyId,
      },
    });

    return NextResponse.json({ ...invoice, items: JSON.parse(invoice.items) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
