import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/Logo.png';
import './public-layout.css';

const navigation = [
    { to: '/', label: 'Home', end: true },
    { to: '/equipment', label: 'The gym' },
    { to: '/trainers', label: 'Our trainers' },
    { to: '/shop', label: 'Shop' },
];

const Header = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButton = useRef(null);
    const authenticated = Boolean(isAuthenticated());
    const dashboardUrl = {
        admin: '/admin-dashboard',
        coach: '/coach-dashboard',
        client: '/dashboard',
    }[user?.role?.toLowerCase()] || '/dashboard';

    useEffect(() => {
        if (!menuOpen) return;
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                menuButton.current?.focus();
            }
        };
        const desktop = window.matchMedia('(min-width: 900px)');
        const closeOnDesktop = (event) => {
            if (event.matches) setMenuOpen(false);
        };
        document.addEventListener('keydown', closeOnEscape);
        desktop.addEventListener('change', closeOnDesktop);
        return () => {
            document.removeEventListener('keydown', closeOnEscape);
            desktop.removeEventListener('change', closeOnDesktop);
        };
    }, [menuOpen]);

    const handleLogout = async () => {
        await logout();
        setMenuOpen(false);
        navigate('/login');
    };

    const accountActions = (
        authenticated ? <>
            <Link to={dashboardUrl} className="sg-account-link" onClick={() => setMenuOpen(false)}>
                <UserRound size={17} aria-hidden="true" /> My dashboard
            </Link>
            <button type="button" className="sg-signout" onClick={handleLogout} aria-label="Log out">
                <LogOut size={19} aria-hidden="true" />
            </button>
        </> : <>
            <Link to="/login" className="sg-account-link" onClick={() => setMenuOpen(false)}>Log in</Link>
            <Link to="/signup" className="sg-button sg-button-red sg-header-join" onClick={() => setMenuOpen(false)}>
                Join the club <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
        </>
    );

    return (
        <header className="sg-header">
            <div className="sg-header-inner">
                <Link to="/" className="sg-brand" aria-label="Salam Gym home" onClick={() => setMenuOpen(false)}>
                    <img src={logo} alt="" width="49" height="49" />
                    <span className="sg-wordmark">SALAM<span>GYM</span><small>STRONGER TOGETHER</small></span>
                </Link>
                <nav className="sg-desktop-nav" aria-label="Main navigation">
                    {navigation.map(({ to, label, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'sg-nav-link is-active' : 'sg-nav-link'}>
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <div className="sg-desktop-account">{accountActions}</div>
                <button ref={menuButton} type="button" className="sg-menu-toggle" aria-expanded={menuOpen} aria-controls="public-mobile-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                </button>
            </div>
            {menuOpen && (
                <div className="sg-mobile-menu" id="public-mobile-menu">
                    <nav aria-label="Mobile navigation">
                        {navigation.map(({ to, label, end }) => (
                            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? 'sg-nav-link is-active' : 'sg-nav-link'}>
                                {label}<ArrowUpRight size={18} aria-hidden="true" />
                            </NavLink>
                        ))}
                    </nav>
                    <div className="sg-mobile-account">{accountActions}</div>
                </div>
            )}
        </header>
    );
};

export default Header;
