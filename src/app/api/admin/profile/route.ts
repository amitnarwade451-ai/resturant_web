import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { verifyJwt } from '@/app/lib/auth';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = verifyJwt(token) as any;
    if (!payload) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const admin = await prisma.admin.findUnique({ where: { id: payload.id } });
    if (!admin) return NextResponse.json({ error: 'Admin not found' }, { status: 404 });

    const { passwordHash, ...safeAdmin } = admin;
    return NextResponse.json(safeAdmin);
}

export async function PUT(request: Request) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = verifyJwt(token) as any;
    if (!payload) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    try {
        const data = await request.json();
        const updateData: any = {
            name: data.name,
            restaurantName: data.restaurantName,
            email: data.email,
            phone: data.phone,
            address: data.address,
        };

        if (data.password && data.password.trim().length > 0) {
            updateData.passwordHash = await bcrypt.hash(data.password, 10);
        }

        await prisma.admin.update({
            where: { id: payload.id },
            data: updateData,
        });

        return NextResponse.json({ success: true, message: 'Profile updated successfully' });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }
}
