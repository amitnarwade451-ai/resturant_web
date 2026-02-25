import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyJwt } from '@/app/lib/auth';
import Link from 'next/link';
import LogoutButton from './LogoutButton';
import './admin.css';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;

    if (!token || !verifyJwt(token)) {
        redirect('/login');
    }

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="sidebar-brand">
                    <div className="brand-logo">🍽️</div>
                    Grand Restaurant
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item">Dashboard</Link>
                    <Link href="/admin/menu" className="nav-item">Menu Management</Link>
                    <Link href="/admin/history" className="nav-item">Order History</Link>
                    <Link href="/admin/tables" className="nav-item">Table Management</Link>
                    <Link href="/admin/profile" className="nav-item">Profile Settings</Link>
                </nav>
                <div className="sidebar-footer">
                    <LogoutButton />
                </div>
            </aside>
            <main className="admin-main">
                {children}
            </main>
        </div>
    );
}
