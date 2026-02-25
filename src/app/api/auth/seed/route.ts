import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/app/lib/prisma';

export async function POST() {
    try {
        const existing = await prisma.admin.findFirst();
        if (existing) {
            return NextResponse.json({ message: 'Admin already exists', email: existing.email });
        }

        const passwordHash = await bcrypt.hash('admin123', 10);
        const admin = await prisma.admin.create({
            data: {
                name: 'Super Admin',
                restaurantName: 'Grand Restaurant',
                email: 'admin@restaurant.com',
                phone: '1234567890',
                address: '123 Main St, City',
                passwordHash,
            },
        });

        return NextResponse.json({
            message: 'Admin created successfully',
            email: admin.email,
            password: 'admin123'
        });
    } catch (error) {
        console.error('Seed Error:', error);
        return NextResponse.json({ error: 'Failed to seed admin' }, { status: 500 });
    }
}

export const GET = POST;
