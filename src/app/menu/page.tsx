import { prisma } from '@/app/lib/prisma';
import PublicMenu from './PublicMenu';

export const dynamic = 'force-dynamic';

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ table?: string, number?: string }> }) {
    const params = await searchParams;
    const items = await prisma.menuItem.findMany({
        orderBy: { createdAt: 'desc' }
    });

    return <PublicMenu items={items} tableId={params.table} tableNumber={params.number} />;
}
