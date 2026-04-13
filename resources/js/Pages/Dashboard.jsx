import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

function DashboardContent() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        window.location.replace('/login');
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🏃 Fitness Tracker</h1>
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <div style={styles.card}>
                <h2 style={styles.welcome}>Welcome back, {user?.name}! 👋</h2>
                <p style={styles.sub}>Your fitness journey starts here.</p>
                <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Email</span>
                    <span style={styles.infoValue}>{user?.email}</span>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard() {
    return (
        <ProtectedRoute>
            <DashboardContent />
        </ProtectedRoute>
    );
}

const styles = {
    container:  { minHeight: '100vh', background: '#f3f4f6', padding: '2rem' },
    header:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
    title:      { fontSize: '22px', fontWeight: '600', margin: 0 },
    card:       { background: '#fff', borderRadius: '12px', padding: '2rem', maxWidth: '600px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
    welcome:    { fontSize: '20px', fontWeight: '600', margin: '0 0 8px' },
    sub:        { color: '#6b7280', fontSize: '14px', margin: '0 0 24px' },
    infoRow:    { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid #f3f4f6' },
    infoLabel:  { fontSize: '13px', color: '#6b7280' },
    infoValue:  { fontSize: '13px', fontWeight: '500' },
    logoutBtn:  { padding: '8px 16px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
};
