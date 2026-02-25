import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { verifyJwt } from '@/app/lib/auth';
import { cookies } from 'next/headers';

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const tables = await prisma.table.findMany({ orderBy: { number: 'asc' } });
    return NextResponse.json(tables);
}

export async function POST(request: Request) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token || !verifyJwt(token)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const data = await request.json();
        if (!data.number) return NextResponse.json({ error: 'Table number required' }, { status: 400 });

        const existing = await prisma.table.findUnique({ where: { number: parseInt(data.number) } });
        if (existing) return NextResponse.json({ error: 'Table number already exists' }, { status: 400 });

        const table = await prisma.table.create({
            data: {
                number: parseInt(data.number),
                name: data.name || `Table ${data.number}`
            }
        });
        return NextResponse.json(table);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to create table' }, { status: 500 });
    }
}
