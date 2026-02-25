import { prisma } from '@/app/lib/prisma';
import './admin.css';
import './orders.css';
import LiveOrdersList from './LiveOrdersList';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Daily orders
    const dailyOrdersCount = await prisma.order.count({
        where: { createdAt: { gte: today } }
    });

    // Monthly orders
    const monthlyOrdersCount = await prisma.order.count({
        where: { createdAt: { gte: firstDayOfMonth } }
    });

    // Most selling items
    const topMenuItems = await prisma.orderItem.groupBy({
        by: ['menuItemId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5
    });

    const popularItemsDetails = await Promise.all(
        topMenuItems.map(async (item) => {
            const menu = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
            return {
                name: menu?.name || 'Unknown',
                quantitySold: item._sum.quantity || 0,
                price: menu?.price || 0
            };
        })
    );

    // Live Orders
    const liveOrders = await prisma.order.findMany({
        where: { status: 'Pending' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
            table: true,
            items: { include: { menuItem: true } }
        }
    });

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard Overview</h1>
                    <p className="page-description">Welcome to your restaurant command center</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-title">Daily Orders</div>
                    <div className="stat-value">{dailyOrdersCount}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-title">Monthly Orders</div>
                    <div className="stat-value">{monthlyOrdersCount}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-title">Live Pending Tickets</div>
                    <div className="stat-value text-primary">{liveOrders.length}</div>
                </div>
            </div>

            <div style={{ marginBottom: '3rem' }}>
                <h2 className="section-title">Incoming Kitchen Tickets</h2>
                <LiveOrdersList initialOrders={liveOrders} />
            </div>

            <div className="list-section">
                <div className="list-header">Most Selling Items</div>
                {popularItemsDetails.length > 0 ? (
                    popularItemsDetails.map((item, index) => (
                        <div key={index} className="list-item">
                            <div>
                                <div className="item-main">{item.name}</div>
                                <div className="item-sub">₹{item.price.toFixed(2)} per unit</div>
                            </div>
                            <div className="stat-badge">
                                {item.quantitySold} Sold
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="list-item item-sub">No sales data yet. Start receiving orders to see statistics!</div>
                )}
            </div>
        </div>
    );
}
