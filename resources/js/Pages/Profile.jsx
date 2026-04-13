import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function ProfileContent() {
    const [form, setForm] = useState({
        age: '', weight: '', height: '', gender: 'male', fitness_goal: 'stay_active'
    });
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/api/profile')
            .then(res => setForm(res.data))
            .catch(() => {}); // No profile yet — that's fine
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/profile', form);
            setMessage('Profile saved successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save profile.');
        } finally { setLoading(false); }
    };

    return (
        <div style={styles.page}>
            <Navbar />
            <div style={styles.content}>
                <h2 style={styles.title}>👤 My Profile</h2>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Personal Information</h3>
                    {message && <div style={styles.success}>{message}</div>}
                    {error   && <div style={styles.error}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.field}>
                                <label style={styles.label}>Age</label>
                                <input style={styles.input} type="number" name="age" value={form.age || ''} onChange={handleChange} placeholder="25" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Weight (kg)</label>
                                <input style={styles.input} type="number" name="weight" value={form.weight || ''} onChange={handleChange} placeholder="70.5" step="0.1" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Height (cm)</label>
                                <input style={styles.input} type="number" name="height" value={form.height || ''} onChange={handleChange} placeholder="175" step="0.1" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Gender</label>
                                <select style={styles.input} name="gender" value={form.gender || 'male'} onChange={handleChange}>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div style={{ ...styles.field, gridColumn: 'span 2' }}>
                                <label style={styles.label}>Fitness Goal</label>
                                <select style={styles.input} name="fitness_goal" value={form.fitness_goal || 'stay_active'} onChange={handleChange}>
                                    <option value="lose_weight">Lose Weight</option>
                                    <option value="build_muscle">Build Muscle</option>
                                    <option value="improve_endurance">Improve Endurance</option>
                                    <option value="stay_active">Stay Active</option>
                                </select>
                            </div>
                        </div>
                        <button style={styles.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Profile'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function Profile() {
    return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}

const styles = {
    page:      { minHeight: '100vh', background: '#f3f4f6' },
    content:   { padding: '2rem', maxWidth: '600px', margin: '0 auto' },
    title:     { fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' },
    card:      { background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' },
    cardTitle: { fontSize: '15px', fontWeight: '600', margin: '0 0 1rem' },
    formGrid:  { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' },
    field:     { display: 'flex', flexDirection: 'column', gap: '6px' },
    label:     { fontSize: '13px', fontWeight: '500', color: '#374151' },
    input:     { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' },
    btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
};
