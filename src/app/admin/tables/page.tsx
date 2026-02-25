"use client";
import { useState, useEffect, FormEvent } from 'react';
import './tables.css';
import '../menu/menu.css'; // Reusing modal styles

type DiningTable = { id: string; number: number; name: string | null };

export default function TablesManager() {
    const [tables, setTables] = useState<DiningTable[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState<DiningTable | null>(null);
    const [formData, setFormData] = useState({ number: '', name: '' });
    const [domain, setDomain] = useState('');

    useEffect(() => {
        fetchTables();
        setDomain(window.location.origin);
    }, []);

    const fetchTables = async () => {
        setLoading(true);
        const res = await fetch('/api/tables');
        if (res.ok) setTables(await res.json());
        setLoading(false);
    };

    const handleOpenModal = (table?: DiningTable) => {
        if (table) {
            setEditingTable(table);
            setFormData({ number: table.number.toString(), name: table.name || '' });
        } else {
            setEditingTable(null);
            setFormData({ number: '', name: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const url = editingTable ? `/api/tables/${editingTable.id}` : '/api/tables';
        const method = editingTable ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (res.ok) {
            setIsModalOpen(false);
            fetchTables();
        } else {
            const data = await res.json();
            alert(data.error || 'Failed to save table.');
        }
    };

    const handleDelete = async (id: string, number: number) => {
        if (!confirm(`Are you sure you want to delete Table ${number}?`)) return;
        const res = await fetch(`/api/tables/${id}`, { method: 'DELETE' });
        if (res.ok) fetchTables();
    };

    const printQR = (tableNumber: number, tableId: string) => {
        const url = `${domain}/menu?table=${tableId}&number=${tableNumber}`;
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
        <html>
          <head><title>Print QR - Table ${tableNumber}</title></head>
          <body style="text-align: center; font-family: sans-serif; padding-top: 50px;">
            <h1>Scan to Order at Table ${tableNumber}</h1>
            <img src="${qrSrc}" alt="QR Code" style="width: 300px; height: 300px; margin: 20px 0;" />
            <p>Point your smartphone camera at this code to view our menu and order instantly!</p>
            <script>
              window.onload = () => { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `);
            printWindow.document.close();
        }
    };

    return (
        <div className="table-manager-container animate-fade-in">
            <div className="menu-header">
                <div>
                    <h1 className="page-title">Dining Tables</h1>
                    <p className="page-description">Generate and manage unique QR codes for table ordering.</p>
                </div>
                <button className="btn-primary" onClick={() => handleOpenModal()} style={{ padding: '0.75rem 1.5rem' }}>
                    + Add New Table
                </button>
            </div>

            {loading ? (
                <p>Loading tables...</p>
            ) : tables.length === 0 ? (
                <div className="cart-empty" style={{ background: 'var(--surface)', borderRadius: 'var(--radius)' }}>
                    No tables configured yet. Add tables to start generating QR codes!
                </div>
            ) : (
                <div className="tables-grid">
                    {tables.map(table => {
                        const tableUrl = `${domain}/menu?table=${table.id}&number=${table.number}`;
                        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(tableUrl)}`;

                        return (
                            <div key={table.id} className="dining-table-card">
                                <div className="card-header">
                                    <div className="table-number-badge">{table.number}</div>
                                    <h3 style={{ margin: 0, color: 'var(--text)' }}>{table.name || `Table ${table.number}`}</h3>
                                </div>

                                <div className="qr-section">
                                    <img src={qrUrl} alt={`QR Code for Table ${table.number}`} className="qr-code-img" />
                                    <a href={tableUrl} target="_blank" rel="noreferrer" className="qr-link">Direct Menu Link</a>
                                    <p className="qr-instruction">Customers order via this code</p>
                                </div>

                                <button className="btn-qr-print" onClick={() => printQR(table.number, table.id)}>
                                    🖨️ Print QR Code
                                </button>

                                <div className="card-actions">
                                    <button className="btn-edit" onClick={() => handleOpenModal(table)}>Edit</button>
                                    <button className="btn-delete" onClick={() => handleDelete(table.id, table.number)}>Delete</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in">
                        <h2 className="modal-title">{editingTable ? 'Edit Table' : 'Add New Table'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-row">
                                <label>Table Number</label>
                                <input required type="number" min="1" value={formData.number} onChange={e => setFormData({ ...formData, number: e.target.value })} placeholder="e.g. 12" />
                            </div>
                            <div className="form-row">
                                <label>Table Name (Optional)</label>
                                <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Window Seat 1" />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">{editingTable ? 'Save Table' : 'Create Table'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
