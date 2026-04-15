import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const current = window.location.pathname;

    const handleLogout = () => {
        logout();
        window.location.replace('/login');
    };

    // 1. Define base links available to everyone
    const links = [
        {
            // Change label to "Back to Dashboard" if currently on an admin page
            label: current.startsWith('/admin') ? '⬅️ Back to Dashboard' : '📊 Dashboard',
            href: '/dashboard'
        },
        { label: '🏃 Exercise',   href: '/exercise' },
        { label: '❤️ Heart Rate',  href: '/heart-rate' },
        { label: '👤 Profile',    href: '/profile' },
    ];

    // 2. Add Admin-only links if the user has the 'admin' role
    if (user?.role === 'admin') {
        links.push(
            { label: '⚙️ Exercise Types', href: '/admin/exercise-types' },
            { label: '👥 Users', href: '/admin/users' }
        );
    }

    return (
        <nav style={styles.nav}>
            <div style={styles.brand}>🏃 Fitness Tracker</div>

            <div style={styles.links}>
                {links.map(link => (
                    <a
                        key={link.href}
                        href={link.href}
                        style={{
                            ...styles.link,
                            ...(current === link.href ? styles.activeLink : {})
                        }}
                    >
                        {link.label}
                    </a>
                ))}
            </div>

            <div style={styles.right}>
                <div style={styles.userInfo}>
                    <span style={styles.username}>{user?.name}</span>
                    {user?.role === 'admin' && (
                        <span style={styles.roleBadge}>Admin</span>
                    )}
                </div>
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    );
}

const styles = {
    nav:         { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', height: '60px', background: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 100 },
    brand:       { fontWeight: '600', fontSize: '16px', whiteSpace: 'nowrap' },
    links:       { display: 'flex', gap: '4px' },
    link:        { padding: '6px 12px', borderRadius: '8px', fontSize: '13px', color: '#6b7280', textDecoration: 'none', transition: 'background .15s' },
    activeLink:  { background: '#eff6ff', color: '#2563eb', fontWeight: '500' },
    right:       { display: 'flex', alignItems: 'center', gap: '12px' },
    userInfo:    { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
    username:    { fontSize: '13px', color: '#111827', fontWeight: '500' },
    roleBadge:   { fontSize: '10px', color: '#2563eb', background: '#eff6ff', padding: '1px 6px', borderRadius: '4px', textTransform: 'uppercase' },
    logoutBtn:   { padding: '6px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
};
