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
        normal:   { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' },
        elevated: { background: 'rgba(217, 119, 6, 0.1)', color: '#d97706', border: '1px solid rgba(217, 119, 6, 0.2)' },
        high:     { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' },
    }[status] || {});

    const s = {
        page:      { minHeight: '100vh', background: 'var(--bg-main)' },
        content:   { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
        card:      { background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' },
        cardTitle: { fontSize: '15px', fontWeight: '600', margin: '0 0 1rem', color: 'var(--text-main)' },
        formGrid:  { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' },
        field:     { display: 'flex', flexDirection: 'column', gap: '6px' },
        label:     { fontSize: '13px', fontWeight: '500', color: 'var(--text-main)' },
        input:     { padding: '10px 12px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' },
        btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
        table:     { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
        th:        { textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontWeight: '500' },
        td:        { padding: '10px 12px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' },
        badge:     { padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '500' },
        deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
        success:   { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        error:     { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        empty:     { color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '2rem' },
    };

    return (
        <div style={s.page}>
            <Navbar />
            <div style={s.content}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 4px', color: 'var(--text-main)' }}>❤️ Resting Heart Rate</h2>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 1.5rem' }}>
                    Track your resting BPM — measured when you wake up before any activity.
                    Exercise heart rate is logged inside the Exercise Log.
                </p>

                <div style={s.card}>
                    <h3 style={s.cardTitle}>Log Heart Rate</h3>
                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div style={s.formGrid}>
                            <div style={s.field}>
                                <label style={s.label}>BPM</label>
                                <input style={s.input} type="number" name="bpm" value={form.bpm} onChange={handleChange} placeholder="72" required />
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Resting BPM</label>
                                <input style={s.input} type="number" name="resting_bpm" value={form.resting_bpm} onChange={handleChange} placeholder="65" />
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Status</label>
                                <select style={s.input} name="status" value={form.status} onChange={handleChange}>
                                    <option value="normal">Normal</option>
                                    <option value="elevated">Elevated</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Recorded At</label>
                                <input style={s.input} type="datetime-local" name="recorded_at" value={form.recorded_at} onChange={handleChange} required />
                            </div>
                        </div>
                        <button style={s.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Heart Rate'}
                        </button>
                    </form>
                </div>

                <div style={s.card}>
                    <h3 style={s.cardTitle}>Heart Rate History</h3>
                    {logs.length === 0 ? (
                        <p style={s.empty}>No records yet.</p>
                    ) : (
                        <table style={s.table}>
                            <thead>
                                <tr>{['Date/Time','BPM','Resting BPM','Status',''].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                                {logs.map(log => (
                                    <tr key={log.id}>
                                        <td style={s.td}>{new Date(log.recorded_at).toLocaleString()}</td>
                                        <td style={s.td}><strong>{log.bpm}</strong></td>
                                        <td style={s.td}>{log.resting_bpm || '—'}</td>
                                        <td style={s.td}>
                                            <span style={{ ...s.badge, ...statusColor(log.status) }}>
                                                {log.status}
                                            </span>
                                        </td>
                                        <td style={s.td}>
                                            <button style={s.deleteBtn} onClick={() => handleDelete(log.id)}>Delete</button>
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
