"use client";

import { useState } from 'react';

type OrderItem = {
    id: string;
    quantity: number;
    menuItem: { name: string; price: number };
};

type Order = {
    id: string;
    totalAmount: number;
    status: string;
    table: { number: number } | null;
    items: OrderItem[];
};

export default function LiveOrdersList({ initialOrders }: { initialOrders: Order[] }) {
    const [orders, setOrders] = useState<Order[]>(initialOrders);
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const markAsSold = async (id: string) => {
        setLoadingId(id);
        try {
            const res = await fetch(`/api/orders/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Completed' })
            });

            if (res.ok) {
                // Remove the order from the live pending list
                setOrders(prev => prev.filter(o => o.id !== id));
            } else {
                alert('Failed to update order status');
            }
        } catch (err) {
            alert('An error occurred while updating the order');
        }
        setLoadingId(null);
    };

    if (orders.length === 0) {
        return (
            <div className="list-item item-sub" style={{ background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                No active orders waiting. Kitchen is clear!
            </div>
        );
    }

    return (
        <div className="live-orders-grid">
            {orders.map(order => (
                <div key={order.id} className="order-card">
                    <div className="order-card-header">
                        <div className="order-table-identifier">
                            🍽️ {order.table ? `Table ${order.table.number}` : 'Takeout / Unknown'}
                        </div>
                        <div className="order-status order-status-pending">Wait</div>
                    </div>
                    <ul className="order-items-list">
                        {order.items.map(i => (
                            <li key={i.id}>
                                <span>{i.quantity}x {i.menuItem.name}</span>
                                <span style={{ color: 'var(--text-muted)' }}>₹{(i.quantity * i.menuItem.price).toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="order-footer" style={{ flexDirection: 'column', gap: '1rem', alignItems: 'stretch' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                            <span>Total</span>
                            <span style={{ color: 'var(--success)' }}>₹{order.totalAmount.toFixed(2)}</span>
                        </div>
                        <button
                            className="btn-primary"
                            style={{ width: '100%', padding: '0.75rem' }}
                            onClick={() => markAsSold(order.id)}
                            disabled={loadingId === order.id}
                        >
                            {loadingId === order.id ? 'Updating...' : 'Mark as Sold (Complete)'}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
