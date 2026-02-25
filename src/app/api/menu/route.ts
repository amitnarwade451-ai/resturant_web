import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { verifyJwt } from '@/app/lib/auth';
import { cookies } from 'next/headers';

export async function GET() {
    const items = await prisma.menuItem.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(items);
}

export async function POST(request: Request) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const data = await request.json();
        if (!data.name || !data.price) return NextResponse.json({ error: 'Name and price required' }, { status: 400 });

        const item = await prisma.menuItem.create({
            data: {
                name: data.name,
                description: data.description || '',
                price: parseFloat(data.price),
                imageUrl: data.imageUrl || null
            }
        });
        return NextResponse.json(item);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    }
}
