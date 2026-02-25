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

        // Check if number conflicts with another table
        if (data.number) {
            const existing = await prisma.table.findFirst({
                where: { number: parseInt(data.number), id: { not: id } }
            });
            if (existing) return NextResponse.json({ error: 'Table number already exists' }, { status: 400 });
        }

        const table = await prisma.table.update({
            where: { id },
            data: {
                number: data.number ? parseInt(data.number) : undefined,
                name: data.name || undefined
            }
        });
        return NextResponse.json(table);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to update table' }, { status: 500 });
    }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await context.params;

    try {
        await prisma.table.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to delete table' }, { status: 500 });
    }
}
