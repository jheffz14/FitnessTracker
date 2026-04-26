import { useState, useEffect } from 'react'; // added useState, useEffect
import { useAuth } from '../context/AuthContext';
import { Link } from '@inertiajs/react';
import api from '../lib/axios';

export default function Navbar() {
    const { user, setUser, logout } = useAuth();
    const current = window.location.pathname;
    const [menuOpen, setMenuOpen] = useState(false); // hamburger state

    // Close menu on navigate
    useEffect(() => { setMenuOpen(false); }, [current]);

    const handleLogout = () => {
        logout();
        window.location.replace('/login');
    };

    const toggleDarkMode = async () => {
        const currentStatus = user?.profile?.is_dark_mode || document.documentElement.getAttribute('data-theme') === 'dark';
        const newStatus = !currentStatus;
        localStorage.setItem('theme', newStatus ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', newStatus ? 'dark' : 'light');
        try {
            setUser({
                ...user,
                profile: { ...(user?.profile || {}), is_dark_mode: newStatus }
            });
            await api.post('/api/profile', {
                ...(user?.profile || {}),
                is_dark_mode: newStatus
            });
        } catch (err) {
            console.error("Theme toggle failed", err);
        }
    };

    const links = [
        { label: current.startsWith('/admin') ? '⬅️ Dashboard' : '📊 Dashboard', href: '/dashboard' },
        { label: '🏃 Exercise', href: '/exercise' },
        { label: '❤️ Heart Rate', href: '/heart-rate' },
        { label: '⚖️ Weight Log', href: '/weight-log' },
        { label: '👤 Profile', href: '/profile' },
    ];

    if (user?.role === 'admin') {
        links.push(
            { label: '⚙️ Types', href: '/admin/exercise-types' },
            { label: '👥 Users', href: '/admin/users' }
        );
    }

    return (
        <nav className="navbar" style={{ ...styles.nav, background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)' }}>

            {/* ── Top bar (brand + right controls) — unchanged on all sizes ── */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>

                <a href="/dashboard">
                <div style={{ ...styles.brand, color: 'var(--text-main)' }}>🏃 Fitness Tracker</div>
                </a>

                {/* Desktop links — hidden on mobile via CSS */}
                <div className="navbar-links" style={styles.links}>
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} style={{
                            ...styles.link,
                            ...(current === link.href ? styles.activeLink : { color: 'var(--text-muted)' })
                        }}>
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar-right" style={styles.right}>
                    <button onClick={toggleDarkMode} style={styles.themeBtn}>
                        {user?.profile?.is_dark_mode ? '☀️' : '🌙'}
                    </button>
                    <span className="navbar-username" style={{ ...styles.username, color: 'var(--text-main)' }}>{user?.name}</span>
                    <button className="navbar-logout" style={styles.logoutBtn} onClick={handleLogout}>Logout</button>

                    {/* Hamburger button — shown only on mobile via CSS */}
                    <button className="hamburger" onClick={() => setMenuOpen(o => !o)} style={styles.hamburger}>
                        <span style={{ ...styles.bar, transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
                        <span style={{ ...styles.bar, opacity: menuOpen ? 0 : 1 }} />
                        <span style={{ ...styles.bar, transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
                    </button>
                </div>
            </div>

            {/* ── Mobile dropdown — only visible when menuOpen ── */}
            {menuOpen && (
                <div className="mobile-menu" style={styles.mobileMenu}>
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} style={{
                            ...styles.mobileLink,
                            ...(current === link.href ? styles.activeMobileLink : { color: 'var(--text-main)' })
                        }}>
                            {link.label}
                        </Link>
                    ))}
                    <div style={styles.mobileMeta}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>👤 {user?.name}</span>
                        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
                    </div>
                </div>
            )}

        </nav>
    );
}

const styles = {
    nav:            { display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, zIndex: 100, padding: '0 2rem' },
    brand:          { fontWeight: '600', fontSize: '16px' },
    links:          { display: 'flex', gap: '4px' },
    link:           { padding: '6px 12px', borderRadius: '8px', fontSize: '13px', textDecoration: 'none', transition: 'all 0.2s ease' },
    activeLink:     { background: 'var(--bg-hover)', color: '#2563eb', fontWeight: '600' },
    right:          { display: 'flex', alignItems: 'center', gap: '15px' },
    themeBtn:       { background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', padding: '5px' },
    username:       { fontSize: '13px', fontWeight: '500' },
    logoutBtn:      { padding: '6px 12px', background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
    // Hamburger — hidden by default, shown via CSS on mobile
    hamburger:      { display: 'none', flexDirection: 'column', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
    bar:            { display: 'block', width: '22px', height: '2px', background: 'var(--text-main)', transition: 'all 0.2s ease', borderRadius: '2px' },
    // Mobile dropdown
    mobileMenu:     { display: 'flex', flexDirection: 'column', gap: '2px', padding: '0.75rem 0', borderTop: '1px solid var(--border-color)' },
    mobileLink:     { padding: '10px 4px', borderRadius: '8px', fontSize: '14px', textDecoration: 'none', display: 'block' },
    activeMobileLink: { color: '#2563eb', fontWeight: '600' },
    mobileMeta:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' },
};
