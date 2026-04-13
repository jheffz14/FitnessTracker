import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import {
    LineChart, Line, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';

// Format date nicely: "Apr 14, 2026"
const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Format duration nicely: "1h 30m"
const formatMinutes = (mins) => {
    if (!mins) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
};

function ActivityContent() {
    const [activities, setActivities] = useState([]);
    const [monthly, setMonthly]       = useState([]);
    const [daily, setDaily]           = useState(null);
    const [view, setView]             = useState('week');
    const [form, setForm] = useState({
        steps: '',
        distance: '',
        calories: '',
        start_time: '',
        end_time: '',
        recorded_date: new Date().toLocaleDateString('en-CA'),
    });
    const [duration, setDuration] = useState('');
    const [message, setMessage]   = useState('');
    const [error, setError]       = useState('');
    const [loading, setLoading]   = useState(false);

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        const [actRes, monRes, dayRes] = await Promise.all([
            api.get('/api/activities'),
            api.get('/api/stats/monthly'),
            api.get('/api/stats/daily'),
        ]);
        setActivities(actRes.data);
        setMonthly(monRes.data);
        setDaily(dayRes.data);
    };

    const handleChange = (e) => {
        const updated = { ...form, [e.target.name]: e.target.value };
        setForm(updated);

        // Auto-calculate duration when both times are set
        if (updated.start_time && updated.end_time) {
            const start = new Date(updated.recorded_date + 'T' + updated.start_time);
            const end   = new Date(updated.recorded_date + 'T' + updated.end_time);
            const mins  = Math.round((end - start) / 60000);
            setDuration(mins > 0 ? formatMinutes(mins) : '');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);

        // Build full datetime strings
        const payload = {
            steps:         form.steps,
            distance:      form.distance,
            calories:      form.calories,
            recorded_date: form.recorded_date,
            start_time:    form.recorded_date + 'T' + form.start_time + ':00',
            end_time:      form.recorded_date + 'T' + form.end_time   + ':00',
        };

        try {
            await api.post('/api/activities', payload);
            setMessage('Activity logged successfully!');
            setDuration('');
            setForm({
                steps: '', distance: '', calories: '',
                start_time: '', end_time: '',
                recorded_date: new Date().toLocaleDateString('en-CA'),
            });
            fetchAll();
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors).flat().join(' '));
            } else {
                setError(err.response?.data?.message || 'Failed to log activity.');
            }
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this activity?')) return;
        await api.delete(`/api/activities/${id}`);
        fetchAll();
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '960px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' }}>
                    🏃 Activity Tracker
                </h2>

                {/* Today's goal summary cards */}
                {daily && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
                        {[
                            { label: 'Steps today',     value: daily.steps.toLocaleString(),    goal: daily.steps_goal.toLocaleString(),          pct: daily.steps_pct,    met: daily.steps_met,    unit: 'steps' },
                            { label: 'Calories burned', value: daily.calories.toLocaleString(), goal: daily.calories_goal.toLocaleString(),        pct: daily.calories_pct, met: daily.calories_met, unit: 'kcal' },
                            { label: 'Active time',     value: formatMinutes(daily.active_minutes), goal: formatMinutes(daily.active_minutes_goal), pct: daily.active_pct,   met: daily.active_met,   unit: '' },
                        ].map(item => (
                            <div key={item.label} style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>{item.label}</div>
                                <div style={{ fontSize: '22px', fontWeight: '700', color: '#111827' }}>
                                    {item.value}
                                    {item.met && <span style={{ fontSize: '14px', marginLeft: '6px' }}>✅</span>}
                                </div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', margin: '4px 0 8px' }}>
                                    Goal: {item.goal} {item.unit}
                                </div>
                                <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%', width: `${item.pct}%`,
                                        background: item.met ? '#16a34a' : '#2563eb',
                                        borderRadius: '999px', transition: 'width .5s'
                                    }} />
                                </div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '3px' }}>{item.pct}% of goal</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Chart */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 2px' }}>📈 Steps Trend</h3>
                            <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                                {view === 'week' ? 'Your recent daily steps' : 'Monthly total steps'}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {['week', 'month'].map(v => (
                                <button key={v} onClick={() => setView(v)} style={{
                                    padding: '5px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer',
                                    background: view === v ? '#2563eb' : 'transparent',
                                    color: view === v ? '#fff' : '#6b7280',
                                    border: '1px solid ' + (view === v ? '#2563eb' : '#d1d5db'),
                                }}>
                                    {v === 'week' ? 'Recent' : '6 Months'}
                                </button>
                            ))}
                        </div>
                    </div>
                    {(view === 'week' ? activities : monthly).length === 0 ? (
                        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem', fontSize: '13px' }}>
                            No data yet — log your first activity below!
                        </p>
                    ) : (
                        <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={view === 'month' ? monthly : [...activities].reverse().slice(0, 14)}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis
                                    dataKey={view === 'month' ? 'month' : 'recorded_date'}
                                    tickFormatter={v => view === 'month' ? v : formatDate(v).split(',')[0]}
                                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                                    axisLine={false} tickLine={false}
                                />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    labelFormatter={v => view === 'month' ? v : formatDate(v)}
                                    formatter={(v) => [v.toLocaleString(), 'Steps']}
                                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                                />
                                {daily?.steps_goal && view === 'week' && (
                                    <ReferenceLine y={daily.steps_goal} stroke="#e5e7eb" strokeDasharray="4 4"
                                        label={{ value: 'Goal', position: 'right', fontSize: 11, fill: '#9ca3af' }} />
                                )}
                                <Line
                                    dataKey={view === 'month' ? 'total_steps' : 'steps'}
                                    stroke="#2563eb" strokeWidth={2}
                                    dot={{ r: 4, fill: '#2563eb' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Log form */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px' }}>Log Activity</h3>
                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 1rem' }}>
                        Enter your start and end time — active duration is calculated automatically.
                    </p>
                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        {/* Time row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                            <div>
                                <label style={s.label}>Date</label>
                                <input style={s.input} type="date" name="recorded_date"
                                    value={form.recorded_date} onChange={handleChange} required />
                            </div>
                            <div>
                                <label style={s.label}>Start time</label>
                                <input style={s.input} type="time" name="start_time"
                                    value={form.start_time} onChange={handleChange} required />
                            </div>
                            <div>
                                <label style={s.label}>End time</label>
                                <input style={s.input} type="time" name="end_time"
                                    value={form.end_time} onChange={handleChange} required />
                            </div>
                        </div>

                        {/* Auto-calculated duration display */}
                        {duration && (
                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', fontSize: '13px', color: '#1d4ed8' }}>
                                ⏱ Active duration calculated: <strong>{duration}</strong>
                            </div>
                        )}

                        {/* Stats row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '14px' }}>
                            {[
                                { name: 'steps',    label: 'Steps',         placeholder: '8,000' },
                                { name: 'distance', label: 'Distance (km)', placeholder: '5.0' },
                                { name: 'calories', label: 'Calories Burned', placeholder: '300' },
                            ].map(f => (
                                <div key={f.name}>
                                    <label style={s.label}>{f.label}</label>
                                    <input style={s.input} type="number" name={f.name}
                                        value={form[f.name]} onChange={handleChange}
                                        placeholder={f.placeholder} required />
                                </div>
                            ))}
                        </div>

                        <button style={s.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Activity'}
                        </button>
                    </form>
                </div>

                {/* History table */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>
                        History
                        <span style={{ fontWeight: '400', color: '#9ca3af', fontSize: '12px', marginLeft: '8px' }}>
                            {activities.length} records
                        </span>
                    </h3>
                    {activities.length === 0 ? (
                        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem', fontSize: '13px' }}>
                            No activities yet. Log your first one above!
                        </p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead>
                                <tr>
                                    {['Date', 'Steps', 'Distance', 'Calories', 'Duration', ''].map(h => (
                                        <th key={h} style={s.th}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {activities.map(a => (
                                    <tr key={a.id} style={{ transition: 'background .1s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={s.td}><strong>{formatDate(a.recorded_date)}</strong></td>
                                        <td style={s.td}>{Number(a.steps).toLocaleString()}</td>
                                        <td style={s.td}>{a.distance} km</td>
                                        <td style={s.td}>{a.calories} kcal</td>
                                        <td style={s.td}>{formatMinutes(a.active_minutes)}</td>
                                        <td style={s.td}>
                                            <button style={s.deleteBtn} onClick={() => handleDelete(a.id)}>
                                                Delete
                                            </button>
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

export default function Activity() {
    return <ProtectedRoute><ActivityContent /></ProtectedRoute>;
}

const s = {
    label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '5px' },
    input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid #e5e7eb', color: '#6b7280', fontWeight: '500', fontSize: '12px' },
    td:        { padding: '12px 12px', borderBottom: '1px solid #f3f4f6', color: '#111827' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
};
