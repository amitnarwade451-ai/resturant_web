"use client";
import { useState, useEffect } from 'react';
import './menu-public.css';

type MenuItem = { id: string; name: string; description: string; price: number; imageUrl: string | null };
type CartItem = MenuItem & { quantity: number };
type SessionOrder = {
    id: string;
    items: CartItem[];
    totalAmount: number;
    date: string;
};

export default function PublicMenu({ items, tableId, tableNumber }: { items: MenuItem[], tableId?: string, tableNumber?: string }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [orderComplete, setOrderComplete] = useState<{ success: boolean, id?: string } | null>(null);
    const [sessionOrders, setSessionOrders] = useState<SessionOrder[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem(`sessionOrders_${tableId || 'takeout'}`);
        if (saved) {
            try {
                setSessionOrders(JSON.parse(saved));
            } catch (e) { }
        }
    }, [tableId]);

    const addToCart = (item: MenuItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === id) {
                    const newQ = item.quantity + delta;
                    return newQ > 0 ? { ...item, quantity: newQ } : item;
                }
                return item;
            }).filter(item => item.quantity > 0);
        });
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setLoading(true);

        const payload = {
            items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
            totalAmount,
            tableId: tableId || null
        };

        try {
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                const newOrder: SessionOrder = {
                    id: data.orderId,
                    items: [...cart],
                    totalAmount: totalAmount,
                    date: new Date().toLocaleTimeString()
                };
                const updatedOrders = [newOrder, ...sessionOrders];
                setSessionOrders(updatedOrders);
                localStorage.setItem(`sessionOrders_${tableId || 'takeout'}`, JSON.stringify(updatedOrders));

                setCart([]);
                setOrderComplete({ success: true, id: data.orderId });
            } else {
                alert(data.error || 'Checkout failed');
            }
        } catch (err) {
            alert('An error occurred during checkout');
        }
        setLoading(false);
    };

    return (
        <div className="public-menu-container animate-fade-in">
            <div className="menu-showcase">
                <div className="menu-hero">
                    <h1 className="restaurant-title">Grand Restaurant</h1>
                    <p className="restaurant-subtitle">
                        {tableNumber ? `Currently ordering for Table ${tableNumber}` : 'Scan & Order directly from your table for seamless dining'}
                    </p>
                </div>

                {items.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        <h2>Menu is being updated</h2>
                        <p>Our chefs are preparing something special. Please check back shortly!</p>
                    </div>
                ) : (
                    <div className="menu-grid">
                        {items.map(item => (
                            <div key={item.id} className="menu-item-card">
                                {item.imageUrl && item.imageUrl.trim() !== '' ? (
                                    <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '220px', objectFit: 'cover' }} />
                                ) : (
                                    <div className="item-img-placeholder">🍽️</div>
                                )}
                                <div className="item-content">
                                    <div className="item-header">
                                        <h3 className="item-name">{item.name}</h3>
                                        <span className="item-price">₹{item.price.toFixed(2)}</span>
                                    </div>
                                    <p className="item-desc">{item.description}</p>
                                    <button className="btn-add" onClick={() => addToCart(item)}>Add to Cart</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="cart-sidebar">
                <h2 className="cart-title">
                    Your Order
                    {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
                </h2>

                {orderComplete ? (
                    <div className="order-success">
                        <h2>🎉 Order Sent!</h2>
                        <p>Order #{orderComplete.id?.substring(0, 8).toUpperCase()} is successfully submitted to the kitchen.</p>
                        <button className="btn-add" style={{ marginTop: '1.5rem' }} onClick={() => setOrderComplete(null)}>Start New Order</button>
                    </div>
                ) : cart.length === 0 ? (
                    <div className="cart-empty">
                        Your tray is empty. <br /> Add some delicious items to get started!
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {cart.map(item => (
                                <div key={item.id} className="cart-item">
                                    <div className="cart-item-info">
                                        <div className="cart-item-name">{item.name}</div>
                                        <div className="cart-item-price">₹{item.price.toFixed(2)} x {item.quantity}</div>
                                    </div>
                                    <div className="cart-controls">
                                        <button className="btn-qty" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                        <span className="cart-qty">{item.quantity}</span>
                                        <button className="btn-qty" onClick={() => updateQuantity(item.id, 1)}>+</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <div className="summary-row">
                                <span>Total</span>
                                <span style={{ color: 'var(--primary)' }}>₹{totalAmount.toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            className="btn-checkout"
                            onClick={handleCheckout}
                            disabled={loading || cart.length === 0}
                        >
                            {loading ? 'Processing...' : 'Complete Purchase'}
                        </button>
                    </>
                )}

                {sessionOrders.length > 0 && (
                    <div style={{ marginTop: '2rem', borderTop: '2px solid rgba(0,0,0,0.05)', paddingTop: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text)' }}>My Placed Orders</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {sessionOrders.map(so => (
                                <div key={so.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '1rem', borderRadius: 'var(--radius)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontWeight: 'bold' }}>
                                        <span>#{so.id.substring(0, 8).toUpperCase()}</span>
                                        <span style={{ color: 'var(--success)' }}>₹{so.totalAmount.toFixed(2)}</span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>{so.date}</div>
                                    <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem', color: 'var(--text)' }}>
                                        {so.items.map(si => (
                                            <li key={si.id}>{si.quantity}x {si.name}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
