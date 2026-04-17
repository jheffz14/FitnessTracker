import { useState, useEffect, useMemo } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function WeightLogContent() {
    const [weightLogs, setWeightLogs] = useState([]);
    const [weightForm, setWeightForm] = useState({
        weight: '',
        recorded_date: new Date().toLocaleDateString('en-CA'),
        notes: ''
    });
    const [showAllWeights, setShowAllWeights] = useState(false);
    const [wMessage, setWMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchWeightLogs();
    }, []);

    const fetchWeightLogs = async () => {
        try {
            const res = await api.get('/api/weight-logs');
            setWeightLogs(res.data);
        } catch (err) {
            console.error("Failed to fetch logs", err);
        }
    };

    const sortedLogs = useMemo(() => {
        return [...weightLogs].sort((a, b) => new Date(a.recorded_date) - new Date(b.recorded_date));
    }, [weightLogs]);

    const tableLogs = useMemo(() => {
        return [...sortedLogs].reverse();
    }, [sortedLogs]);

    const handleWeightLog = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/api/weight-logs', weightForm);
            setWMessage('Weight logged successfully!');
            setWeightLogs(prevLogs => [...prevLogs, res.data]);
            setWeightForm({ weight: '', recorded_date: new Date().toLocaleDateString('en-CA'), notes: '' });
            setTimeout(() => setWMessage(''), 3000);
        } catch (err) {
            setWMessage('Failed to log weight.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteWeight = async (id) => {
        if (!window.confirm('Delete this entry?')) return;
        try {
            await api.delete(`/api/weight-logs/${id}`);
            setWeightLogs(prev => prev.filter(log => log.id !== id));
        } catch (err) {
            alert("Failed to delete entry.");
        }
    };

    const formatDate = (d) => {
        if (!d) return '—';
        const date = new Date(d);
        if (isNaN(date)) return d;
        return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const s = {
        label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', marginBottom: '5px' },
        input:     { width: '100%', padding: '10px 12px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
        btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 },
        th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontWeight: '500', fontSize: '12px' },
        td:        { padding: '12px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' },
        deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
        success:   { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        card:      { background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' },
        // --- NEW: Table Wrapper for horizontal scroll ---
        tableWrapper: { overflowX: 'auto', WebkitOverflowScrolling: 'touch', marginBottom: '1rem' }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)', overflowY: 'auto' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem', color: 'var(--text-main)' }}>⚖️ Weight Tracking</h2>

                <div style={s.card}>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 1rem' }}>
                        Log your weight regularly to track progress.
                    </p>

                    {wMessage && <div style={s.success}>{wMessage}</div>}

                    <form onSubmit={handleWeightLog} style={{ display: 'flex', gap: '10px', marginBottom: '2rem', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '120px' }}>
                            <label style={s.label}>Weight (kg)</label>
                            <input
                                style={s.input} type="number" step="0.1"
                                value={weightForm.weight} required
                                onChange={e => setWeightForm({ ...weightForm, weight: e.target.value })}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: '140px' }}>
                            <label style={s.label}>Date</label>
                            <input
                                style={s.input} type="date"
                                value={weightForm.recorded_date}
                                onChange={e => setWeightForm({ ...weightForm, recorded_date: e.target.value })}
                            />
                        </div>
                        <div style={{ flex: 2, minWidth: '160px' }}>
                            <label style={s.label}>Notes (optional)</label>
                            <input
                                style={s.input} type="text"
                                value={weightForm.notes}
                                onChange={e => setWeightForm({ ...weightForm, notes: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button style={s.btn} type="submit" disabled={loading}>
                                {loading ? 'Logging...' : '+ Log Weight'}
                            </button>
                        </div>
                    </form>

                    {sortedLogs.length >= 2 && (
                        <div style={{ marginBottom: '2.5rem' }}>
                            <ResponsiveContainer width="100%" height={220}>
                                <LineChart data={sortedLogs}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                                    <XAxis
                                        dataKey="recorded_date"
                                        tickFormatter={(d) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                                        tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                        axisLine={false} tickLine={false}
                                    />
                                    <YAxis
                                        domain={['auto', 'auto']}
                                        tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                        axisLine={false} tickLine={false}
                                    />
                                    <Tooltip
                                        labelFormatter={(d) => formatDate(d)}
                                        formatter={(v) => [`${v} kg`, 'Weight']}
                                        contentStyle={{ borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '12px', background: 'var(--bg-card)', color: 'var(--text-main)' }}
                                    />
                                    <Line dataKey="weight" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {tableLogs.length > 0 && (
                        <>
                            {/* --- WRAPPER ADDED HERE --- */}
                            <div style={s.tableWrapper}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '550px' }}>
                                    <thead>
                                        <tr>
                                            {['Date', 'Weight', 'Notes', ''].map(h => (
                                                <th key={h} style={s.th}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tableLogs
                                            .slice(0, showAllWeights ? undefined : 10)
                                            .map(log => (
                                                <tr key={log.id}
                                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                    <td style={s.td}>{formatDate(log.recorded_date)}</td>
                                                    <td style={s.td}><strong>{log.weight} kg</strong></td>
                                                    <td style={s.td}>{log.notes || '—'}</td>
                                                    <td style={s.td}>
                                                        <button style={s.deleteBtn} onClick={() => handleDeleteWeight(log.id)}>
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>

                            {tableLogs.length > 10 && (
                                <div style={{ textAlign: 'center', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                                    <button
                                        onClick={() => setShowAllWeights(!showAllWeights)}
                                        style={{
                                            padding: '8px 20px', background: 'transparent',
                                            border: '1px solid var(--border-color)', borderRadius: '8px',
                                            fontSize: '13px', cursor: 'pointer', color: 'var(--text-main)'
                                        }}
                                    >
                                        {showAllWeights ? 'Show less ↑' : `Show all ${tableLogs.length} entries ↓`}
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {weightLogs.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '2rem 0' }}>
                            No weight entries yet. Log your first one above!
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function WeightLog() {
    return <ProtectedRoute><WeightLogContent /></ProtectedRoute>;
}
