import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    // Still checking if user is logged in
    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f3f4f6'
            }}>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>Loading...</p>
            </div>
        );
    }

    // No user and not loading — redirect to login
    if (!user) {
        window.location.replace('/login');
        return null;
    }

    // User is logged in — show the page
    return children;
}
