import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const { items, totalAmount, tableId } = await request.json();

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
        }

        const orderData: any = {
            totalAmount,
            status: 'Pending',
            items: {
                create: items.map((item: any) => ({
                    quantity: item.quantity,
                    menuItem: { connect: { id: item.id } }
                }))
            }
        };
        if (tableId) orderData.table = { connect: { id: tableId } };

        const order = await prisma.order.create({ data: orderData });

        return NextResponse.json({ success: true, orderId: order.id });
    } catch (error) {
        console.error('Order creation error:', error);
        return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }
}
