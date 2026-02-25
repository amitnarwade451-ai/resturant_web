"use client";

import { useState, useEffect, FormEvent } from 'react';
import './menu.css';

type MenuItem = { id: string; name: string; description: string; price: number; imageUrl: string | null };

export default function MenuManager() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

    // Form states
    const [formData, setFormData] = useState({ name: '', description: '', price: '', imageUrl: '' });

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        const res = await fetch('/api/menu');
        if (res.ok) {
            setItems(await res.json());
        }
        setLoading(false);
    };

    const handleOpenModal = (item?: MenuItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                description: item.description,
                price: item.price.toString(),
                imageUrl: item.imageUrl || ''
            });
        } else {
            setEditingItem(null);
            setFormData({ name: '', description: '', price: '', imageUrl: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const payload = {
            name: formData.name,
            description: formData.description,
            price: parseFloat(formData.price),
            imageUrl: formData.imageUrl || null
        };

        const url = editingItem ? `/api/menu/${editingItem.id}` : '/api/menu';
        const method = editingItem ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            handleCloseModal();
            fetchItems();
        } else {
            alert('Failed to save item. Please try again.');
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete ${name}?`)) return;

        const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
        if (res.ok) {
            fetchItems();
        } else {
            alert('Failed to delete item.');
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="menu-header">
                <div>
                    <h1 className="page-title">Menu Management</h1>
                    <p className="page-description">Add, edit, or remove items from your publicly accessible menu.</p>
                </div>
                <button className="btn-primary" onClick={() => handleOpenModal()} style={{ padding: '0.75rem 1.5rem' }}>
                    + Add New Item
                </button>
            </div>

            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Description</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={4} style={{ textAlign: 'center' }}>Loading menu items...</td></tr>
                        ) : items.length === 0 ? (
                            <tr><td colSpan={4} style={{ textAlign: 'center' }}>No items found. Add some!</td></tr>
                        ) : (
                            items.map(item => (
                                <tr key={item.id}>
                                    <td className="item-main">{item.name}</td>
                                    <td className="item-sub" style={{ maxWidth: '300px' }}>
                                        {item.description.length > 50 ? item.description.substring(0, 50) + '...' : item.description}
                                    </td>
                                    <td><span className="badge-price">₹{item.price.toFixed(2)}</span></td>
                                    <td>
                                        <div className="table-actions">
                                            <button className="btn-edit" onClick={() => handleOpenModal(item)}>Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(item.id, item.name)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in">
                        <h2 className="modal-title">{editingItem ? 'Edit Menu Item' : 'Add New Item'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-row">
                                <label>Item Name</label>
                                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Classic Cheeseburger" />
                            </div>
                            <div className="form-row">
                                <label>Description</label>
                                <textarea rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Briefly describe the item..."></textarea>
                            </div>
                            <div className="form-row">
                                <label>Price (₹)</label>
                                <input required type="number" step="0.01" min="0" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} placeholder="9.99" />
                            </div>
                            <div className="form-row">
                                <label>Image URL (Optional)</label>
                                <input type="url" value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} placeholder="https://example.com/image.jpg" />
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                                <button type="submit" className="btn-primary">{editingItem ? 'Save Changes' : 'Create Item'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
