import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function WorkoutContent() {
    const [workouts, setWorkouts] = useState([]);
    const [form, setForm] = useState({
        type: 'running', duration: '', distance: '', calories: '',
        notes: '', started_at: '', ended_at: '',
    });
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => { fetchWorkouts(); }, []);

    const fetchWorkouts = async () => {
        const res = await api.get('/api/workouts');
        setWorkouts(res.data);
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/workouts', form);
            setMessage('Workout logged!');
            setForm({ type: 'running', duration: '', distance: '', calories: '', notes: '', started_at: '', ended_at: '' });
            fetchWorkouts();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to log workout.');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this workout?')) return;
        await api.delete(`/api/workouts/${id}`);
        fetchWorkouts();
    };

    const formatDuration = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}m ${s}s`;
    };

    return (
        <div style={styles.page}>
            <Navbar />
            <div style={styles.content}>
                <h2 style={styles.title}>💪 Workout Tracker</h2>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Log a Workout</h3>
                    {message && <div style={styles.success}>{message}</div>}
                    {error   && <div style={styles.error}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.field}>
                                <label style={styles.label}>Type</label>
                                <select style={styles.input} name="type" value={form.type} onChange={handleChange}>
                                    {['running','walking','cycling','swimming','gym','other'].map(t => (
                                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Duration (seconds)</label>
                                <input style={styles.input} type="number" name="duration" value={form.duration} onChange={handleChange} placeholder="1800 = 30 min" required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Distance (km)</label>
                                <input style={styles.input} type="number" name="distance" value={form.distance} onChange={handleChange} placeholder="5.0" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Calories</label>
                                <input style={styles.input} type="number" name="calories" value={form.calories} onChange={handleChange} placeholder="280" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Started At</label>
                                <input style={styles.input} type="datetime-local" name="started_at" value={form.started_at} onChange={handleChange} required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Ended At</label>
                                <input style={styles.input} type="datetime-local" name="ended_at" value={form.ended_at} onChange={handleChange} />
                            </div>
                            <div style={{ ...styles.field, gridColumn: 'span 2' }}>
                                <label style={styles.label}>Notes</label>
                                <input style={styles.input} type="text" name="notes" value={form.notes} onChange={handleChange} placeholder="Morning run, felt great..." />
                            </div>
                        </div>
                        <button style={styles.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Workout'}
                        </button>
                    </form>
                </div>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Workout History</h3>
                    {workouts.length === 0 ? (
                        <p style={styles.empty}>No workouts logged yet.</p>
                    ) : (
                        <table style={styles.table}>
                            <thead>
                                <tr>{['Type','Duration','Distance','Calories','Date',''].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                                {workouts.map(w => (
                                    <tr key={w.id}>
                                        <td style={styles.td}><span style={styles.typeBadge}>{w.type}</span></td>
                                        <td style={styles.td}>{formatDuration(w.duration)}</td>
                                        <td style={styles.td}>{w.distance ? `${w.distance} km` : '—'}</td>
                                        <td style={styles.td}>{w.calories ? `${w.calories} kcal` : '—'}</td>
                                        <td style={styles.td}>{new Date(w.started_at).toLocaleDateString()}</td>
                                        <td style={styles.td}>
                                            <button style={styles.deleteBtn} onClick={() => handleDelete(w.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Workout() {
    return <ProtectedRoute><WorkoutContent /></ProtectedRoute>;
}

const styles = {
    page:      { minHeight: '100vh', background: '#f3f4f6' },
    content:   { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
    title:     { fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' },
    card:      { background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' },
    cardTitle: { fontSize: '15px', fontWeight: '600', margin: '0 0 1rem' },
    formGrid:  { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' },
    field:     { display: 'flex', flexDirection: 'column', gap: '6px' },
    label:     { fontSize: '13px', fontWeight: '500', color: '#374151' },
    input:     { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' },
    btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    table:     { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
    th:        { textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #e5e7eb', color: '#6b7280', fontWeight: '500' },
    td:        { padding: '10px 12px', borderBottom: '1px solid #f3f4f6' },
    typeBadge: { padding: '3px 10px', background: '#eff6ff', color: '#2563eb', borderRadius: '999px', fontSize: '12px', fontWeight: '500' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    empty:     { color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '2rem' },
};
