import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { verifyJwt } from '@/app/lib/auth';
import { cookies } from 'next/headers';

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await context.params;

    try {
        const data = await request.json();

        if (!data.status) {
            return NextResponse.json({ error: 'Status is required' }, { status: 400 });
        }

        const order = await prisma.order.update({
            where: { id },
            data: { status: data.status }
        });

        return NextResponse.json(order);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}
