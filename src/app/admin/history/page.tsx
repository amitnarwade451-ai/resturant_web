import { prisma } from '@/app/lib/prisma';
import '../admin.css';
import '../orders.css';

export const dynamic = 'force-dynamic';

export default async function OrderHistoryPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
    const params = await searchParams;
    const filterStatus = params.status || 'All';

    const filter = filterStatus !== 'All' ? { status: filterStatus } : {};

    const orders = await prisma.order.findMany({
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
            table: true,
            items: { include: { menuItem: true } }
        }
    });

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1 className="page-title">Order History</h1>
                    <p className="page-description">Detailed log of all orders</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href="/admin/history" className="btn-secondary" style={filterStatus === 'All' ? { background: 'var(--primary)', color: 'white', borderColor: 'var(--primary)' } : {}}>All</a>
                    <a href="/admin/history?status=Pending" className="btn-secondary" style={filterStatus === 'Pending' ? { background: 'var(--primary)', color: 'white', borderColor: 'var(--primary)' } : {}}>Pending</a>
                    <a href="/admin/history?status=Completed" className="btn-secondary" style={filterStatus === 'Completed' ? { background: 'var(--primary)', color: 'white', borderColor: 'var(--primary)' } : {}}>Completed</a>
                </div>
            </div>

            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date & Time</th>
                            <th>Table</th>
                            <th>Items</th>
                            <th>Status</th>
                            <th>Total (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center' }}>No orders found.</td></tr>
                        ) : (
                            orders.map(order => (
                                <tr key={order.id}>
                                    <td className="item-sub" style={{ fontFamily: 'monospace' }}>
                                        #{order.id.substring(0, 8).toUpperCase()}
                                    </td>
                                    <td>
                                        <div className="item-main">{order.createdAt.toLocaleDateString()}</div>
                                        <div className="item-sub">{order.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </td>
                                    <td>
                                        <div className="item-main">{order.table ? `Table ${order.table.number}` : 'Takeout'}</div>
                                    </td>
                                    <td>
                                        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                            {order.items.map(i => (
                                                <li key={i.id}>{i.quantity}x {i.menuItem.name}</li>
                                            ))}
                                        </ul>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: 'bold',
                                            backgroundColor: order.status === 'Completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(249, 115, 22, 0.1)',
                                            color: order.status === 'Completed' ? 'var(--success)' : 'var(--primary)'
                                        }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td><span className="badge-price" style={{ background: 'transparent', color: 'var(--text)', padding: 0 }}>₹{order.totalAmount.toFixed(2)}</span></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
