import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        window.location.replace('/login');
    };

    const links = [
        { label: '📊 Dashboard', href: '/dashboard' },
        { label: '🏃 Activities', href: '/activities' },
        { label: '❤️ Heart Rate', href: '/heart-rate' },
        { label: '💪 Workouts', href: '/workouts' },
        { label: '👤 Profile', href: '/profile' },
    ];

    const current = window.location.pathname;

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
                <span style={styles.username}>{user?.name}</span>
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    );
}

const styles = {
    nav:        { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', height: '60px', background: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 100 },
    brand:      { fontWeight: '600', fontSize: '16px', whiteSpace: 'nowrap' },
    links:      { display: 'flex', gap: '4px' },
    link:       { padding: '6px 12px', borderRadius: '8px', fontSize: '13px', color: '#6b7280', textDecoration: 'none', transition: 'background .15s' },
    activeLink: { background: '#eff6ff', color: '#2563eb', fontWeight: '500' },
    right:      { display: 'flex', alignItems: 'center', gap: '12px' },
    username:   { fontSize: '13px', color: '#6b7280' },
    logoutBtn:  { padding: '6px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
};
