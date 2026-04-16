import { useState } from 'react';
import { router, Link } from '@inertiajs/react'; // 1. Added Link for SPA navigation
import { useAuth } from '../../context/AuthContext';

export default function Login() {
    const { login } = useAuth();

    const [form, setForm]     = useState({ email: '', password: '' });
    const [error, setError]   = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form.email, form.password);
            router.visit('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Fitness Tracker</h1>
                <p style={styles.subtitle}>Sign in to your account</p>

                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input
                            style={styles.input}
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button style={styles.button} type="submit" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <p style={styles.link}>
                    Don't have an account?{' '}
                    {/* 2. Used Inertia Link instead of <a> */}
                    <Link href="/register" style={{ color: '#2563eb', textDecoration: 'none' }}>Register</Link>
                </p>
            </div>
        </div>
    );
}

// 3. Updated styles to use CSS variables from your app.css
const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-main)', // Use variable
        transition: 'background 0.3s ease'
    },
    card: {
        background: 'var(--bg-card)', // Use variable
        padding: '2rem',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        border: '1px solid var(--border-color)'
    },
    title: {
        fontSize: '24px',
        fontWeight: '600',
        margin: '0 0 4px',
        textAlign: 'center',
        color: 'var(--text-main)' // Use variable
    },
    subtitle: {
        color: 'var(--text-muted)', // Use variable
        textAlign: 'center',
        margin: '0 0 24px',
        fontSize: '14px'
    },
    field: { marginBottom: '16px' },
    label: {
        display: 'block',
        fontSize: '13px',
        fontWeight: '500',
        marginBottom: '6px',
        color: 'var(--text-main)' // Use variable
    },
    input: {
        width: '100%',
        padding: '10px 12px',
        background: 'var(--bg-main)', // Darker input in dark mode
        color: 'var(--text-main)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        fontSize: '14px',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '11px',
        background: '#2563eb',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: '500',
        cursor: 'pointer',
        marginTop: '8px'
    },
    error: {
        background: '#fef2f2',
        color: '#dc2626',
        padding: '10px 12px',
        borderRadius: '8px',
        fontSize: '13px',
        marginBottom: '16px',
        border: '1px solid #fee2e2'
    },
    link: { textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', marginTop: '16px' },
};
