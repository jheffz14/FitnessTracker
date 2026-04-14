import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function HeartRateContent() {
    const [logs, setLogs]       = useState([]);
    const [form, setForm]       = useState({ bpm: '', resting_bpm: '', status: 'normal', recorded_at: '' });
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => { fetchLogs(); }, []);

    const fetchLogs = async () => {
        const res = await api.get('/api/heart-rates');
        setLogs(res.data);
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/heart-rates', form);
            setMessage('Heart rate logged!');
            setForm({ bpm: '', resting_bpm: '', status: 'normal', recorded_at: '' });
            fetchLogs();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to log heart rate.');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this record?')) return;
        await api.delete(`/api/heart-rates/${id}`);
        fetchLogs();
    };

    const statusColor = (status) => ({
        normal:   { background: '#f0fdf4', color: '#16a34a' },
        elevated: { background: '#fffbeb', color: '#d97706' },
        high:     { background: '#fef2f2', color: '#dc2626' },
    }[status] || {});

    return (
        <div style={styles.page}>
            <Navbar />
            <div style={styles.content}>
               <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 4px' }}>❤️ Resting Heart Rate</h2>
<p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 1.5rem' }}>
    Track your resting BPM — measured when you wake up before any activity.
    Exercise heart rate is logged inside the Exercise Log.
</p>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Log Heart Rate</h3>
                    {message && <div style={styles.success}>{message}</div>}
                    {error   && <div style={styles.error}>{error}</div>}
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.formGrid}>
                            <div style={styles.field}>
                                <label style={styles.label}>BPM</label>
                                <input style={styles.input} type="number" name="bpm" value={form.bpm} onChange={handleChange} placeholder="72" required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Resting BPM</label>
                                <input style={styles.input} type="number" name="resting_bpm" value={form.resting_bpm} onChange={handleChange} placeholder="65" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Status</label>
                                <select style={styles.input} name="status" value={form.status} onChange={handleChange}>
                                    <option value="normal">Normal</option>
                                    <option value="elevated">Elevated</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Recorded At</label>
                                <input style={styles.input} type="datetime-local" name="recorded_at" value={form.recorded_at} onChange={handleChange} required />
                            </div>
                        </div>
                        <button style={styles.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Heart Rate'}
                        </button>
                    </form>
                </div>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Heart Rate History</h3>
                    {logs.length === 0 ? (
                        <p style={styles.empty}>No records yet.</p>
                    ) : (
                        <table style={styles.table}>
                            <thead>
                                <tr>{['Date/Time','BPM','Resting BPM','Status',''].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                                {logs.map(log => (
                                    <tr key={log.id}>
                                        <td style={styles.td}>{new Date(log.recorded_at).toLocaleString()}</td>
                                        <td style={styles.td}><strong>{log.bpm}</strong></td>
                                        <td style={styles.td}>{log.resting_bpm || '—'}</td>
                                        <td style={styles.td}>
                                            <span style={{ ...styles.badge, ...statusColor(log.status) }}>
                                                {log.status}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <button style={styles.deleteBtn} onClick={() => handleDelete(log.id)}>Delete</button>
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

export default function HeartRate() {
    return <ProtectedRoute><HeartRateContent /></ProtectedRoute>;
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
    badge:     { padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '500' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    empty:     { color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '2rem' },
    form:      {},
};
