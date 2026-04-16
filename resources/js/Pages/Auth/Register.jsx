import { useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
    const { register } = useAuth();

    const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '', gender: 'male'
});
    const [error, setError]   = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.password_confirmation) {
        setError('Passwords do not match.');
        return;
    }

    setLoading(true);
    try {
        // ADD form.gender HERE as the 5th argument
        await register(
            form.name,
            form.email,
            form.password,
            form.password_confirmation,
            form.gender
        );
        router.visit('/dashboard');
    } catch (err) {
        setError(err.response?.data?.message || 'Registration failed.');
    } finally {
        setLoading(false);
    }
};

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Fitness Tracker</h1>
                <p style={styles.subtitle}>Create your account</p>

                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label style={styles.label}>Name</label>
                        <input style={styles.input} type="text" name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input style={styles.input} type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input style={styles.input} type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 8 characters" required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Confirm Password</label>
                        <input style={styles.input} type="password" name="password_confirmation" value={form.password_confirmation} onChange={handleChange} placeholder="Repeat password" required />
                    </div>

                          <div style={styles.field}>
                              <label style={styles.label}>Gender</label>
                              <select
                                  name="gender"
                                  value={form.gender}
                                  onChange={handleChange}
                                  style={styles.input}
                              >
                                  <option value="male">Male</option>
                                  <option value="female">Female</option>
                              </select>
                          </div>

                    <button style={styles.button} type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p style={styles.link}>
                    Already have an account?{' '}
                    <a href="/login">Sign in</a>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' },
    card:      { background: '#fff', padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
    title:     { fontSize: '24px', fontWeight: '600', margin: '0 0 4px', textAlign: 'center' },
    subtitle:  { color: '#6b7280', textAlign: 'center', margin: '0 0 24px', fontSize: '14px' },
    field:     { marginBottom: '16px' },
    label:     { display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' },
    input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    button:    { width: '100%', padding: '11px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '500', cursor: 'pointer', marginTop: '8px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
    link:      { textAlign: 'center', fontSize: '13px', color: '#6b7280', marginTop: '16px' },
};
