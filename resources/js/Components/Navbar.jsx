import { useAuth } from '../context/AuthContext';
import { Link } from '@inertiajs/react'; // 1. Using the Inertia Link
import api from '../lib/axios';

export default function Navbar() {
    const { user, setUser, logout } = useAuth();
    const current = window.location.pathname;

    const handleLogout = () => {
        logout();
        window.location.replace('/login');
    };

   const toggleDarkMode = async () => {
    // Get current status safely
    const currentStatus = user?.profile?.is_dark_mode || document.documentElement.getAttribute('data-theme') === 'dark';
    const newStatus = !currentStatus;

    // 1. Update LocalStorage immediately (for instant UI response)
    localStorage.setItem('theme', newStatus ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', newStatus ? 'dark' : 'light');

    try {
        // 2. Update local React state
        setUser({
            ...user,
            profile: { ...(user?.profile || {}), is_dark_mode: newStatus }
        });

        // 3. Sync with Database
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
        <nav style={{...styles.nav, background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)'}}>
            <div style={{...styles.brand, color: 'var(--text-main)'}}>🏃 Fitness Tracker</div>

            <div style={styles.links}>
                {links.map((link) => (
                    /* 2. Changed <a> to <Link> to enable SPA navigation */
                    <Link
                        key={link.href}
                        href={link.href}
                        style={{
                            ...styles.link,
                            ...(current === link.href ? styles.activeLink : { color: 'var(--text-muted)' })
                        }}
                    >
                        {link.label}
                    </Link>
                ))}
            </div>

            <div style={styles.right}>
                <button onClick={toggleDarkMode} style={styles.themeBtn}>
                    {user?.profile?.is_dark_mode ? '☀️' : '🌙'}
                </button>
                <div style={styles.userInfo}>
                    <span style={{...styles.username, color: 'var(--text-main)'}}>{user?.name}</span>
                </div>
                <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
            </div>
        </nav>
    );
}

const styles = {
    nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', height: '60px', position: 'sticky', top: 0, zIndex: 100 },
    brand: { fontWeight: '600', fontSize: '16px' },
    links: { display: 'flex', gap: '4px' },
    link: { padding: '6px 12px', borderRadius: '8px', fontSize: '13px', textDecoration: 'none', transition: 'all 0.2s ease' },
    activeLink: { background: 'var(--bg-hover)', color: '#2563eb', fontWeight: '600' },
    right: { display: 'flex', alignItems: 'center', gap: '15px' },
    themeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', padding: '5px' },
    userInfo: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
    username: { fontSize: '13px', fontWeight: '500' },
    logoutBtn: { padding: '6px 12px', background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }
};
