import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const formatDate = (d) => {
    if (!d) return '—';
    const date = new Date(d);
    if (isNaN(date)) return d;
    return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDuration = (mins) => {
    if (!mins && mins !== 0) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
};

const TYPE_ICONS  = { walking: '🚶', running: '🏃', cycling: '🚴', swimming: '🏊', gym: '🏋️', other: '⚡' };
const TYPE_LABELS = { walking: 'Walking', running: 'Running', cycling: 'Cycling', swimming: 'Swimming', gym: 'Gym / Weights', other: 'Other' };
const MET_VALUES  = { walking: 3.5, running: 8.0, cycling: 6.0, swimming: 7.0, gym: 5.0, other: 4.0 };
const MET_NOTES   = {
    walking:  'MET 3.5 — moderate walking pace',
    running:  'MET 8.0 — ~10 km/h jogging pace',
    cycling:  'MET 6.0 — moderate cycling',
    swimming: 'MET 7.0 — moderate freestyle',
    gym:      'MET 5.0 — general strength training',
    other:    'MET 4.0 — light general activity',
};

function ExerciseContent() {
    const [logs, setLogs]       = useState([]);
    const [monthly, setMonthly] = useState([]);
    const [daily, setDaily]     = useState(null);
    const [profile, setProfile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [showAll, setShowAll] = useState(false);
    const [form, setForm] = useState({
        type: 'walking',
        exercise_date: new Date().toLocaleDateString('en-CA'),
        start_time: '', end_time: '',
        distance: '', steps: '', notes: '',
        heart_rate_bpm: '', heart_rate_after_bpm: '',
    });
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        const [logRes, monRes, dayRes, profRes] = await Promise.all([
            api.get('/api/exercise-logs'),
            api.get('/api/stats/monthly'),
            api.get('/api/stats/daily'),
            api.get('/api/profile').catch(() => ({ data: null })),
        ]);
        setLogs(logRes.data);
        setMonthly(monRes.data);
        setDaily(dayRes.data);
        setProfile(profRes.data);
    };

    const calcPreview = (updated) => {
        if (updated.start_time && updated.end_time) {
            const start = new Date(`2000-01-01T${updated.start_time}`);
            const end   = new Date(`2000-01-01T${updated.end_time}`);
            const mins  = Math.round((end - start) / 60000);
            if (mins > 0) {
                const weight   = profile?.weight ?? 70;
                const met      = MET_VALUES[updated.type] ?? 4.0;
                const calories = Math.round(met * weight * (mins / 60));
                setPreview({ duration: formatDuration(mins), calories, mins, met, weight });
            } else { setPreview(null); }
        } else { setPreview(null); }
    };

    const handleChange = (e) => {
        const updated = { ...form, [e.target.name]: e.target.value };
        setForm(updated);
        calcPreview(updated);
    };

    const selectType = (type) => {
        const updated = { ...form, type };
        setForm(updated);
        calcPreview(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/exercise-logs', form);
            setMessage('Exercise logged successfully!');
            setPreview(null);
            setForm({
                type: 'walking',
                exercise_date: new Date().toLocaleDateString('en-CA'),
                start_time: '', end_time: '',
                distance: '', steps: '', notes: '',
                heart_rate_bpm: '', heart_rate_after_bpm: '',
            });
            fetchAll();
        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(errors
                ? Object.values(errors).flat().join(' ')
                : err.response?.data?.message || 'Failed to log exercise.');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this exercise log?')) return;
        await api.delete(`/api/exercise-logs/${id}`);
        fetchAll();
    };

    const showSteps   = ['walking', 'running'].includes(form.type);
    const displayLogs = showAll ? logs : logs.slice(0, 10);

    const totalStats = logs.reduce((acc, l) => ({
        sessions: acc.sessions + 1,
        calories: acc.calories + (l.calories_burned || 0),
        duration: acc.duration + (l.duration_minutes || 0),
        distance: acc.distance + parseFloat(l.distance || 0),
    }), { sessions: 0, calories: 0, duration: 0, distance: 0 });

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '960px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' }}>🏃 Exercise Log</h2>

                {/* Today's summary */}
                {daily && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
                        {[
                            { label: 'Active today',    value: formatDuration(daily.active_minutes), goal: formatDuration(daily.active_minutes_goal), pct: daily.active_pct,   met: daily.active_met },
                            { label: 'Calories burned', value: `${daily.calories} kcal`,             goal: `${daily.calories_goal} kcal`,             pct: daily.calories_pct, met: daily.calories_met },
                            { label: 'Steps today',     value: daily.steps.toLocaleString(),         goal: `${daily.steps_goal.toLocaleString()}`,     pct: daily.steps_pct,   met: daily.steps_met },
                        ].map(item => (
                            <div key={item.label} style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>{item.label}</div>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>
                                    {item.value} {item.met && '✅'}
                                </div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', margin: '4px 0 8px' }}>Goal: {item.goal}</div>
                                <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${item.pct}%`, background: item.met ? '#16a34a' : '#2563eb', borderRadius: '999px' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Today's sessions breakdown */}
                {daily?.breakdown?.length > 0 && (
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                        <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '10px', color: '#374151' }}>Today's sessions</div>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {daily.breakdown.map(b => (
                                <div key={b.type} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', border: '1px solid #e5e7eb' }}>
                                    <span style={{ marginRight: '6px' }}>{TYPE_ICONS[b.type]}</span>
                                    <strong>{TYPE_LABELS[b.type]}</strong>
                                    <span style={{ color: '#6b7280', marginLeft: '8px' }}>{formatDuration(b.duration_minutes)} · {b.calories} kcal{b.distance ? ` · ${b.distance}km` : ''}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* All-time totals */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '1.5rem' }}>
                    {[
                        { label: 'Total sessions', value: totalStats.sessions },
                        { label: 'Total calories', value: `${totalStats.calories.toLocaleString()} kcal` },
                        { label: 'Total active',   value: formatDuration(totalStats.duration) },
                        { label: 'Total distance', value: `${totalStats.distance.toFixed(1)} km` },
                    ].map(s => (
                        <div key={s.label} style={{ background: '#fff', borderRadius: '10px', padding: '1rem', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                            <div style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>{s.value}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '3px' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Monthly calories chart */}
                {monthly.some(m => m.total_calories > 0) && (
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>📈 Monthly Calories Burned</h3>
                        <ResponsiveContainer width="100%" height={160}>
                            <LineChart data={monthly}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip formatter={(v) => [`${v.toLocaleString()} kcal`, 'Calories']} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                                <Line dataKey="total_calories" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Log form */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px' }}>Log Exercise</h3>
                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 1.25rem' }}>
                        Calories are auto-calculated using the MET formula: <strong>MET × your weight × duration</strong>.
                        Steps and distance are optional.
                    </p>
                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        {/* Type selector */}
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={s.label}>Exercise type</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {Object.entries(TYPE_ICONS).map(([type, icon]) => (
                                    <button key={type} type="button" onClick={() => selectType(type)} style={{
                                        padding: '8px 14px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer',
                                        background: form.type === type ? '#eff6ff' : '#fff',
                                        border: '1px solid ' + (form.type === type ? '#2563eb' : '#d1d5db'),
                                        color: form.type === type ? '#2563eb' : '#374151',
                                        fontWeight: form.type === type ? '600' : '400',
                                    }}>
                                        {icon} {TYPE_LABELS[type]}
                                    </button>
                                ))}
                            </div>
                            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>
                                📊 Calorie formula: {MET_NOTES[form.type]}
                            </div>
                        </div>

                        {/* Date + Times */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                            <div>
                                <label style={s.label}>Date</label>
                                <input style={s.input} type="date" name="exercise_date" value={form.exercise_date} onChange={handleChange} required />
                            </div>
                            <div>
                                <label style={s.label}>Start time</label>
                                <input style={s.input} type="time" name="start_time" value={form.start_time} onChange={handleChange} required />
                            </div>
                            <div>
                                <label style={s.label}>End time</label>
                                <input style={s.input} type="time" name="end_time" value={form.end_time} onChange={handleChange} required />
                            </div>
                        </div>

                        {/* Live calorie preview */}
                        {preview && (
                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '14px 16px', marginBottom: '14px' }}>
                                <div style={{ display: 'flex', gap: '24px', marginBottom: '8px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', color: '#6b7280' }}>Duration</div>
                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1d4ed8' }}>{preview.duration}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', color: '#6b7280' }}>Calories burned</div>
                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1d4ed8' }}>{preview.calories} kcal</div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '11px', color: '#93c5fd', lineHeight: '1.5' }}>
                                    🔢 Formula: MET {preview.met} × {preview.weight}kg weight × {(preview.mins/60).toFixed(2)}h = <strong>{preview.calories} kcal</strong>
                                    {!profile?.weight && (
                                        <span style={{ display: 'block', color: '#f59e0b', marginTop: '3px' }}>
                                            ⚠️ Using default 70kg — <a href="/profile" style={{ color: '#f59e0b' }}>add your weight in Profile</a> for accurate results
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Optional fields */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                            {showSteps && (
                                <div>
                                    <label style={s.label}>Steps <span style={{ color: '#9ca3af', fontWeight: '400' }}>(optional — for walking/running)</span></label>
                                    <input style={s.input} type="number" name="steps" value={form.steps} onChange={handleChange} placeholder="8,000" />
                                </div>
                            )}
                            <div>
                                <label style={s.label}>Distance km <span style={{ color: '#9ca3af', fontWeight: '400' }}>(optional)</span></label>
                                <input style={s.input} type="number" step="0.01" name="distance" value={form.distance} onChange={handleChange} placeholder="5.0" />
                            </div>
                        </div>

                        {/* Heart rate during/after exercise */}
                        <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '10px', padding: '14px', marginBottom: '14px' }}>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>
                                ❤️ Heart Rate <span style={{ fontWeight: '400', color: '#9ca3af' }}>(optional — measured during/after exercise)</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                <div>
                                    <label style={s.label}>BPM during exercise</label>
                                    <input style={s.input} type="number" name="heart_rate_bpm" value={form.heart_rate_bpm} onChange={handleChange} placeholder="140" />
                                </div>
                                <div>
                                    <label style={s.label}>BPM after exercise (recovery)</label>
                                    <input style={s.input} type="number" name="heart_rate_after_bpm" value={form.heart_rate_after_bpm} onChange={handleChange} placeholder="90" />
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '14px' }}>
                            <label style={s.label}>Notes <span style={{ color: '#9ca3af', fontWeight: '400' }}>(optional)</span></label>
                            <input style={s.input} type="text" name="notes" value={form.notes} onChange={handleChange} placeholder="Morning run, felt great..." />
                        </div>

                        <button style={s.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Exercise'}
                        </button>
                    </form>
                </div>

                {/* History with pagination */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>
                        Exercise History
                        <span style={{ fontWeight: '400', color: '#9ca3af', fontSize: '12px', marginLeft: '8px' }}>
                            {logs.length} sessions total
                        </span>
                    </h3>
                    {logs.length === 0 ? (
                        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem', fontSize: '13px' }}>
                            No exercise logged yet. Log your first session above!
                        </p>
                    ) : (
                        <>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                    <thead>
                                        <tr>
                                            {['Date','Type','Duration','Calories','Distance','Steps','Heart Rate',''].map(h => (
                                                <th key={h} style={s.th}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayLogs.map(log => (
                                            <tr key={log.id}
                                                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <td style={s.td}><strong>{formatDate(log.exercise_date)}</strong></td>
                                                <td style={s.td}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                        {TYPE_ICONS[log.type]}
                                                        <span style={{ textTransform: 'capitalize' }}>{log.type}</span>
                                                    </span>
                                                </td>
                                                <td style={s.td}>{formatDuration(log.duration_minutes)}</td>
                                                <td style={s.td}>{log.calories_burned} kcal</td>
                                                <td style={s.td}>{log.distance ? `${log.distance} km` : '—'}</td>
                                                <td style={s.td}>{log.steps ? Number(log.steps).toLocaleString() : '—'}</td>
                                                <td style={s.td}>
                                                    {log.heart_rate_bpm ? (
                                                        <span style={{ fontSize: '12px' }}>
                                                            ❤️ {log.heart_rate_bpm}
                                                            {log.heart_rate_after_bpm ? ` → ${log.heart_rate_after_bpm}` : ''} bpm
                                                        </span>
                                                    ) : '—'}
                                                </td>
                                                <td style={s.td}>
                                                    <button style={s.deleteBtn} onClick={() => handleDelete(log.id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {logs.length > 10 && (
                                <div style={{ textAlign: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f3f4f6' }}>
                                    <button onClick={() => setShowAll(!showAll)} style={{
                                        padding: '8px 20px', background: 'transparent',
                                        border: '1px solid #d1d5db', borderRadius: '8px',
                                        fontSize: '13px', cursor: 'pointer', color: '#374151'
                                    }}>
                                        {showAll ? `Show less ↑` : `Show all ${logs.length} sessions ↓`}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Exercise() {
    return <ProtectedRoute><ExerciseContent /></ProtectedRoute>;
}

const s = {
    label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '5px' },
    input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    btn:       { padding: '10px 28px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid #e5e7eb', color: '#6b7280', fontWeight: '500', fontSize: '12px', whiteSpace: 'nowrap' },
    td:        { padding: '12px', borderBottom: '1px solid #f3f4f6', color: '#111827' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
};
