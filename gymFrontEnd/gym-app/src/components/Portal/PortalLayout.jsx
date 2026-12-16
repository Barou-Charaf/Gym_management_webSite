import { createElement, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { House, CalendarDays, Users, MessageCircle, Bell, UserRound, ArrowUpRight, LogOut, Menu, X, Heart, Dumbbell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PortalDialog from './PortalDialog';
import logo from '../../assets/Logo.png';
import './portal.css';

const coachLinks = [
    ['', 'Overview', House], ['clients', 'My members', Users], ['bookings', 'Sessions', CalendarDays],
    ['chat', 'Messages', MessageCircle], ['profile', 'My profile', UserRound],
];
const memberLinks = [
    ['', 'Profile & membership', UserRound], ['bookings', 'My sessions', CalendarDays],
    ['chat', 'Messages', MessageCircle], ['notifications', 'Notifications', Bell],
];

export default function PortalLayout({ role }) {
    const coach = role === 'coach';
    const base = coach ? '/coach-dashboard' : '/dashboard';
    const links = coach ? coachLinks : memberLinks;
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState('');
    const currentPath = location.pathname.replace(/\/$/, '');
    const active = path => currentPath === `${base}${path ? `/${path}` : ''}` || (!coach && !path && currentPath === `${base}/profile`);
    const currentTitle = links.find(([path]) => active(path))?.[1] || 'Your space';

    const handleLogout = async () => {
        setLoggingOut(true); setLogoutError('');
        try { await logout(); navigate('/login'); }
        catch { setLogoutError('Unable to sign out. Please try again.'); setLoggingOut(false); }
    };
    const navigation = <>
        <Link to="/" className="portal-brand" aria-label="Salam Gym home"><img src={logo} alt="Salam Gym" /><span>{coach ? 'COACH SPACE' : 'MEMBER SPACE'}</span></Link>
        <div className="portal-nav-caption">YOUR EVERYDAY</div>
        <nav aria-label={coach ? 'Coach navigation' : 'Member navigation'}>
            {links.map(([path, label, Icon]) => <Link key={path} to={`${base}${path ? `/${path}` : ''}`}
                onClick={() => setMenuOpen(false)} className={`portal-nav-link ${active(path) ? 'is-active' : ''}`} aria-current={active(path) ? 'page' : undefined}>
                {createElement(Icon, { size: 19, strokeWidth: 1.7 })}<span>{label}</span>{active(path) && <span className="portal-nav-dot" />}
            </Link>)}
        </nav>
        <div className="portal-sidebar-note">
            {coach ? <Dumbbell size={22} /> : <Heart size={22} />}
            <strong>{coach ? 'Good coaching starts with you.' : 'Small steps. Stronger you.'}</strong>
            <p>{coach ? 'Bring your experience. We’ll make room for the progress.' : 'Your next session is another step in the right direction.'}</p>
            <Link to={coach ? `${base}/bookings` : '/trainers'} onClick={() => setMenuOpen(false)}>{coach ? 'See your sessions' : 'Meet your coaches'}<ArrowUpRight size={15} /></Link>
        </div>
        <Link className="portal-back-site" to="/">Visit the gym website<ArrowUpRight size={15} /></Link>
    </>;

    return <div className={`sg-portal portal-shell is-${role}`}>
        <aside className="portal-sidebar">{navigation}</aside>
        {menuOpen && <PortalDialog label="Navigation" onClose={() => setMenuOpen(false)} className="portal-mobile-navigation">
            <button className="portal-mobile-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={20} /></button>
            {navigation}
        </PortalDialog>}
        <div className="portal-workspace">
            <header className="portal-topbar">
                <div className="portal-breadcrumb"><button className="portal-menu-toggle" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu size={21} /></button><span>{coach ? 'Coach space' : 'Member space'}</span><span>/</span><strong>{currentTitle}</strong></div>
                <div className="portal-account"><span className="portal-account-icon"><UserRound size={17} /></span><span>{user?.name || (coach ? 'Coach' : 'Member')}<small>{coach ? 'Coach account' : 'Member account'}</small></span><button onClick={handleLogout} disabled={loggingOut} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button></div>
            </header>
            {logoutError && <p className="portal-session-error" role="alert">{logoutError}</p>}
            <main className={`portal-content ${currentPath.endsWith('/chat') ? 'is-messages' : ''}`}><Outlet /></main>
            <footer className="portal-footer"><span>SALAM GYM</span><span>A little stronger. Every day.</span></footer>
        </div>
    </div>;
}
