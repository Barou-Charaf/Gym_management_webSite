import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { createElement, useState, useEffect } from 'react';
import { LayoutDashboard, Users, UserRound, Megaphone, Dumbbell, Building2, ShoppingBag, CalendarDays, Bell, Receipt, ScanLine, Settings, Menu, X, ArrowUpRight, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/api';
import logo from '../../assets/Logo.png';
import '../../components/Admin/admin.css';

const navigation = [
    { group: 'OVERVIEW', items: [['', 'Dashboard', LayoutDashboard], ['checkin-clients', 'Member check-in', ScanLine], ['bookings', 'Bookings', CalendarDays]] },
    { group: 'PEOPLE', items: [['manage-clients', 'Members', Users], ['manage-coaches', 'Coaches', UserRound], ['announcements', 'Announcements', Megaphone]] },
    { group: 'CLUB & SHOP', items: [['equipment', 'Equipment', Dumbbell], ['manage-gyms', 'Gym locations', Building2], ['shop-products', 'Products', ShoppingBag], ['reports', 'Orders & payments', Receipt]] },
    { group: 'WORKSPACE', items: [['notifications', 'Notifications', Bell], ['settings', 'Settings', Settings]] },
];

export default function AdminDashboard() {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const current = navigation.flatMap(group => group.items).find(([path]) => location.pathname.replace(/\/$/, '') === `/admin-dashboard${path ? `/${path}` : ''}`)?.[1] || 'Dashboard';
    useEffect(() => {
        let active = true;
        const refresh = () => notificationApi.getUnreadCount().then(({ data }) => { if (active) setUnreadCount(Number(data.unreadCount) || 0); }).catch(() => {});
        refresh();
        const timer = setInterval(refresh, 30000);
        window.addEventListener('refreshUnreadCount', refresh);
        return () => { active = false; clearInterval(timer); window.removeEventListener('refreshUnreadCount', refresh); };
    }, []);
    useEffect(() => { const close = event => { if (event.key === 'Escape') setMenuOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, []);
    return <div className="sg-admin admin-shell">
        <aside className={`admin-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Administration navigation">
            <div className="admin-brand"><Link to="/" aria-label="Salam Gym home"><img src={logo} alt="Salam Gym" /></Link><span>CLUB ADMINISTRATION</span><button className="admin-mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={19} /></button></div>
            <nav>{navigation.map(group => <div className="admin-nav-group" key={group.group}><p>{group.group}</p>{group.items.map(([path, name, Icon]) => <NavLink key={path} end={!path} to={`/admin-dashboard${path ? `/${path}` : ''}`} onClick={() => setMenuOpen(false)} className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}>{createElement(Icon, { size: 17, strokeWidth: 1.6 })}<span>{name}</span>{path === 'notifications' && unreadCount > 0 && <small>{unreadCount > 99 ? '99+' : unreadCount}</small>}</NavLink>)}</div>)}</nav>
            <Link to="/" className="admin-site-link">Visit the public site<ArrowUpRight size={16} /></Link>
        </aside>
        {menuOpen && <button className="admin-nav-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
        <div className="admin-workspace">
            <header className="admin-topbar"><div className="admin-breadcrumb"><button className="admin-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Open navigation"><Menu size={20} /></button><span>Workspace</span><span>/</span><strong>{current}</strong></div><div className="admin-topbar-actions"><span className="admin-role">Administrator</span><button onClick={async () => { await logout(); navigate('/login'); }} aria-label="Log out"><LogOut size={16} /><span>Log out</span></button></div></header>
            <main className="admin-content"><Outlet /></main>
            <footer className="admin-footer"><span>SALAM GYM</span><span>A little stronger. Every day.</span></footer>
        </div>
    </div>;
}
