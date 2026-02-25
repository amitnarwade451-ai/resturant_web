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
        const item = await prisma.menuItem.update({
            where: { id },
            data: {
                name: data.name,
                description: data.description,
                price: parseFloat(data.price),
                imageUrl: data.imageUrl || null
            }
        });
        return NextResponse.json(item);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
    }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await context.params;

    try {
        await prisma.menuItem.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
    }
}
