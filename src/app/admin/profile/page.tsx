"use client";

import { useState, useEffect } from 'react';
import './profile.css';

export default function ProfilePage() {
    const [formData, setFormData] = useState({
        name: '',
        restaurantName: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const res = await fetch('/api/admin/profile');
        if (res.ok) {
            const data = await res.json();
            setFormData(prev => ({
                ...prev,
                name: data.name || '',
                restaurantName: data.restaurantName || '',
                email: data.email || '',
                phone: data.phone || '',
                address: data.address || ''
            }));
        }
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (formData.password && formData.password !== formData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        setSaving(true);
        const res = await fetch('/api/admin/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: formData.name,
                restaurantName: formData.restaurantName,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                password: formData.password
            })
        });

        const data = await res.json();
        if (res.ok) {
            setMessage({ type: 'success', text: data.message || 'Profile updated successfully' });
            setFormData(prev => ({ ...prev, password: '', confirmPassword: '' })); // Clear password fields
        } else {
            setMessage({ type: 'error', text: data.error || 'Failed to update profile' });
        }
        setSaving(false);
    };

    if (loading) return <div>Loading profile details...</div>;

    return (
        <div className="profile-container animate-fade-in">
            <div>
                <h1 className="page-title">Profile Settings</h1>
                <p className="page-description">Manage your personal information and restaurant details.</p>
            </div>

            <div className="profile-card">
                {message.text && (
                    <div className={`status-message ${message.type === 'error' ? 'status-error' : 'status-success'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="section-title">Personal Details</div>
                    <div className="form-grid">
                        <div>
                            <label className="field-label">Admin Name</label>
                            <input required className="field-input" type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" />
                        </div>
                        <div>
                            <label className="field-label">Email Address</label>
                            <input required className="field-input" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="admin@restaurant.com" />
                        </div>
                    </div>

                    <div className="divider"></div>

                    <div className="section-title">Restaurant Details</div>
                    <div className="form-grid">
                        <div className="form-group-full">
                            <label className="field-label">Restaurant Name</label>
                            <input required className="field-input" type="text" value={formData.restaurantName} onChange={e => setFormData({ ...formData, restaurantName: e.target.value })} placeholder="Grand Restaurant" />
                        </div>
                        <div className="form-group-full">
                            <label className="field-label">Address</label>
                            <input className="field-input" type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="123 Main St, City" />
                        </div>
                        <div className="form-group-full">
                            <label className="field-label">Phone Number</label>
                            <input className="field-input" type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="+1 234 567 890" />
                        </div>
                    </div>

                    <div className="divider"></div>

                    <div className="section-title">Security</div>
                    <p className="page-description" style={{ marginBottom: '1.5rem' }}>Leave blank if you do not want to change your password.</p>
                    <div className="form-grid">
                        <div>
                            <label className="field-label">New Password</label>
                            <input className="field-input" type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" />
                        </div>
                        <div>
                            <label className="field-label">Confirm New Password</label>
                            <input className="field-input" type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} placeholder="••••••••" />
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn-save" disabled={saving}>
                            {saving ? 'Saving Changes...' : 'Save Profile Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
