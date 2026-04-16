import { useState, useEffect, useRef } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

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

const CATEGORY_ICONS = {
    Cardio: '🏃', Strength: '🏋️', Flexibility: '🧘', Sports: '⚽', Other: '⚡'
};

function ExerciseContent() {
    const [logs, setLogs] = useState([]);
    const [monthly, setMonthly] = useState([]);
    const [daily, setDaily] = useState(null);
    const [profile, setProfile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [showAll, setShowAll] = useState(false);
    const [exerciseTypes, setExerciseTypes] = useState([]);
    const [loadingTypes, setLoadingTypes] = useState(true);
    const [latestWeightKg, setLatestWeightKg] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const scrollRef = useRef(null);

    const [form, setForm] = useState({
        type: '',
        exercise_date: new Date().toLocaleDateString('en-CA'),
        start_time: '', end_time: '',
        distance: '', steps: '', notes: '',
        heart_rate_bpm: '', heart_rate_after_bpm: '',
    });

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchTypes = async () => {
            try {
                const res = await api.get('/api/exercise-types');
                const types = res.data;
                setExerciseTypes(types);
                if (types.length > 0 && !form.type) {
                    setForm(prev => ({ ...prev, type: types[0].name }));
                }
            } catch (err) {
                const fallback = [
                    { name: 'walking', category: 'Cardio', unit: 'minutes', met_value: 3.5 },
                    { name: 'running', category: 'Cardio', unit: 'minutes', met_value: 8.0 },
                    { name: 'cycling', category: 'Cardio', unit: 'minutes', met_value: 6.0 },
                    { name: 'other',   category: 'Other',  unit: 'minutes', met_value: 4.0 },
                ];
                setExerciseTypes(fallback);
                setForm(prev => ({ ...prev, type: fallback[0].name }));
            } finally {
                setLoadingTypes(false);
            }
        };
        fetchTypes();
        fetchAll();
    }, []);

    const fetchAll = async () => {
        try {
            const [logRes, monRes, dayRes, profRes, weightRes] = await Promise.all([
                api.get('/api/exercise-logs'),
                api.get('/api/stats/monthly'),
                api.get('/api/stats/daily'),
                api.get('/api/profile').catch(() => ({ data: null })),
                api.get('/api/weight-logs').catch(() => ({ data: [] })),
            ]);
            setLogs(logRes.data);
            setMonthly(monRes.data);
            setDaily(dayRes.data);
            setProfile(profRes.data);
            const wLogs = weightRes.data;
            if (wLogs && wLogs.length > 0) setLatestWeightKg(wLogs[0].weight);
            else setLatestWeightKg(null);
        } catch (err) {
            console.error("Data fetch error", err);
        }
    };

    const getSelectedType = () => exerciseTypes.find(t => t.name === form.type);

    const calcPreview = (updated) => {
        if (updated.start_time && updated.end_time && updated.type) {
            try {
                const start = new Date(`2000-01-01T${updated.start_time}`);
                const end   = new Date(`2000-01-01T${updated.end_time}`);
                let mins = Math.round((end - start) / 60000);
                if (mins < 0) mins += 24 * 60;
                if (mins > 0) {
                    const weight = latestWeightKg || profile?.weight || 70;
                    const selectedType = exerciseTypes.find(t => t.name === updated.type);
                    const met = selectedType?.met_value || 4.0;
                    const calories = Math.round(met * weight * (mins / 60));
                    setPreview({ duration: formatDuration(mins), calories, mins, met, weight });
                } else { setPreview(null); }
            } catch (e) { setPreview(null); }
        } else { setPreview(null); }
    };

    const handleChange = (e) => {
        const updated = { ...form, [e.target.name]: e.target.value };
        setForm(updated);
        calcPreview(updated);
    };

    const selectType = (typeName) => {
        const updated = { ...form, type: typeName };
        setForm(updated);
        calcPreview(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        const payload = {
            ...form,
            distance: form.distance === '' ? null : form.distance,
            steps: form.steps === '' ? null : form.steps,
            heart_rate_bpm: form.heart_rate_bpm === '' ? null : form.heart_rate_bpm,
            heart_rate_after_bpm: form.heart_rate_after_bpm === '' ? null : form.heart_rate_after_bpm,
        };
        try {
            await api.post('/api/exercise-logs', payload);
            setMessage('Exercise logged successfully!');
            setPreview(null);
            setForm({
                type: exerciseTypes[0]?.name || 'walking',
                exercise_date: new Date().toLocaleDateString('en-CA'),
                start_time: '', end_time: '', distance: '', steps: '', notes: '',
                heart_rate_bpm: '', heart_rate_after_bpm: '',
            });
            fetchAll();
        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(errors ? Object.values(errors).flat().join(' ') : 'Failed to log exercise.');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this exercise log?')) return;
        await api.delete(`/api/exercise-logs/${id}`);
        fetchAll();
    };

    const getTypeIcon = (typeName, category) => {
        if (!typeName) return '⚡';
        const iconMap = { walking: '🚶', running: '🏃', cycling: '🚴', swimming: '🏊', gym: '🏋️', yoga: '🧘' };
        return iconMap[typeName.toLowerCase()] || CATEGORY_ICONS[category] || '🏅';
    };

    const categories = ['All', ...Object.keys(CATEGORY_ICONS)];
    const filteredTypes = exerciseTypes.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const displayLogs = showAll ? logs : logs.slice(0, 10);
    const totalStats = logs.reduce((acc, l) => ({
        sessions: acc.sessions + 1,
        calories: acc.calories + (l.calories_burned || 0),
        duration: acc.duration + (l.duration_minutes || 0),
        distance: acc.distance + parseFloat(l.distance || 0),
    }), { sessions: 0, calories: 0, duration: 0, distance: 0 });

    const s = {
        label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', marginBottom: '5px' },
        input:     { width: '100%', padding: '10px 12px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
        btn:       { width: '100%', padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' },
        th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '12px' },
        td:        { padding: '12px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' },
        deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' },
        success:   { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '10px', borderRadius: '8px', marginBottom: '10px', fontSize: '13px' },
        error:     { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)', padding: '10px', borderRadius: '8px', marginBottom: '10px', fontSize: '13px' },
        card:      { background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' },
    };

    if (loadingTypes) return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
            <Navbar />
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading exercise types...</div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '960px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem', color: 'var(--text-main)' }}>🏃 Exercise Log</h2>

                {/* Today's summary cards */}
                {daily && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
                        {[
                            { label: 'Active today',    value: formatDuration(daily.active_minutes),       goal: formatDuration(daily.active_minutes_goal), pct: daily.active_pct,   met: daily.active_met },
                            { label: 'Calories burned', value: `${daily.calories} kcal`,                  goal: `${daily.calories_goal} kcal`,             pct: daily.calories_pct, met: daily.calories_met },
                            { label: 'Steps today',     value: daily.steps.toLocaleString(),              goal: `${daily.steps_goal.toLocaleString()}`,    pct: daily.steps_pct,    met: daily.steps_met },
                        ].map(item => (
                            <div key={item.label} style={{ background: 'var(--bg-card)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{item.label}</div>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {item.value} {item.met && '✅'}
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '4px 0 8px' }}>Goal: {item.goal}</div>
                                <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '999px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${item.pct}%`, background: item.met ? '#16a34a' : '#2563eb', borderRadius: '999px' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Totals */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '1.5rem' }}>
                    {[
                        { label: 'Total sessions', value: totalStats.sessions },
                        { label: 'Total calories', value: `${totalStats.calories.toLocaleString()} kcal` },
                        { label: 'Total active',   value: formatDuration(totalStats.duration) },
                        { label: 'Total distance', value: `${totalStats.distance.toFixed(1)} km` },
                    ].map(item => (
                        <div key={item.label} style={{ background: 'var(--bg-card)', borderRadius: '10px', padding: '1rem', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                            <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)' }}>{item.value}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>{item.label}</div>
                        </div>
                    ))}
                </div>

                {/* Log form */}
                <div style={s.card}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px', color: 'var(--text-main)' }}>Log Exercise</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 1.25rem' }}>Select an activity and set your time.</p>

                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={s.label}>1. Choose Exercise Type</label>
                            <input
                                style={{ ...s.input, marginBottom: '12px' }}
                                placeholder="🔍 Search activities..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '10px', scrollbarWidth: 'none' }} ref={scrollRef}>
                                {categories.map(cat => (
                                    <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                                        style={{
                                            flex: '0 0 auto', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
                                            border: '1px solid ' + (selectedCategory === cat ? '#2563eb' : 'var(--border-color)'),
                                            background: selectedCategory === cat ? '#2563eb' : 'var(--bg-hover)',
                                            color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                                            fontWeight: '500'
                                        }}>
                                        {cat === 'All' ? '🌐' : CATEGORY_ICONS[cat]} {cat}
                                    </button>
                                ))}
                            </div>
                            <div style={{
                                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px',
                                maxHeight: '200px', overflowY: 'auto', padding: '8px', border: '1px solid var(--border-color)', borderRadius: '8px'
                            }}>
                                {filteredTypes.map(type => (
                                    <button key={type.id || type.name} type="button" onClick={() => selectType(type.name)}
                                        style={{
                                            padding: '10px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', textAlign: 'left',
                                            background: form.type === type.name ? 'var(--bg-hover)' : 'var(--bg-hover)',
                                            border: '1px solid ' + (form.type === type.name ? '#2563eb' : 'var(--border-color)'),
                                            color: form.type === type.name ? '#2563eb' : 'var(--text-main)',
                                            fontWeight: form.type === type.name ? '600' : '400',
                                        }}>
                                        {getTypeIcon(type.name, type.category)} {type.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                            <div><label style={s.label}>Date</label><input style={s.input} type="date" name="exercise_date" value={form.exercise_date} onChange={handleChange} required /></div>
                            <div><label style={s.label}>Start time</label><input style={s.input} type="time" name="start_time" value={form.start_time} onChange={handleChange} required /></div>
                            <div><label style={s.label}>End time</label><input style={s.input} type="time" name="end_time" value={form.end_time} onChange={handleChange} required /></div>
                        </div>

                        {getSelectedType()?.unit === 'km' && (
                            <div style={{ marginBottom: '14px' }}>
                                <label style={s.label}>Distance (km)</label>
                                <input style={s.input} type="number" step="0.1" name="distance" value={form.distance} onChange={handleChange} placeholder="e.g. 5.2" />
                            </div>
                        )}

                        {['Walking', 'Running'].includes(form.type) && (
                            <div style={{ marginBottom: '14px' }}>
                                <label style={s.label}>Steps</label>
                                <input style={s.input} type="number" name="steps" value={form.steps} onChange={handleChange} placeholder="e.g. 10000" />
                            </div>
                        )}

                        {preview && (
                            <div style={{ background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px 16px', marginBottom: '14px' }}>
                                <div style={{ display: 'flex', gap: '24px', marginBottom: '8px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Duration</div>
                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#2563eb' }}>{preview.duration}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Calories burned</div>
                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#2563eb' }}>{preview.calories} kcal</div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                                    Formula: MET {preview.met} × {preview.weight}kg × {(preview.mins/60).toFixed(2)}h = {preview.calories} kcal
                                    {latestWeightKg
                                        ? <span style={{ display: 'block', color: 'var(--text-muted)', marginTop: '2px' }}>Using your latest weight log: {latestWeightKg}kg</span>
                                        : profile?.weight
                                            ? <span style={{ display: 'block', color: 'var(--text-muted)', marginTop: '2px' }}>Using profile weight: {profile.weight}kg</span>
                                            : <span style={{ display: 'block', color: '#f59e0b', marginTop: '2px' }}>⚠️ Using default 70kg — <a href="/profile" style={{ color: '#f59e0b' }}>add your weight in Profile</a></span>
                                    }
                                </div>
                            </div>
                        )}

                        <div style={{ background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px', marginBottom: '14px' }}>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '10px' }}>❤️ Heart Rate</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                <input style={s.input} type="number" name="heart_rate_bpm" value={form.heart_rate_bpm} onChange={handleChange} placeholder="BPM during" />
                                <input style={s.input} type="number" name="heart_rate_after_bpm" value={form.heart_rate_after_bpm} onChange={handleChange} placeholder="BPM after" />
                            </div>
                        </div>

                        <div style={{ marginBottom: '14px' }}>
                            <label style={s.label}>Notes</label>
                            <input style={s.input} type="text" name="notes" value={form.notes} onChange={handleChange} placeholder="Optional notes..." />
                        </div>

                        <button style={s.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Exercise'}
                        </button>
                    </form>
                </div>

                {/* History */}
                <div style={s.card}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem', color: 'var(--text-main)' }}>Exercise History</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead>
                                <tr>
                                    {['Date','Type','Duration','Calories','HR',''].map(h => <th key={h} style={s.th}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {displayLogs.map(log => (
                                    <tr key={log.id}>
                                        <td style={s.td}>{formatDate(log.exercise_date)}</td>
                                        <td style={s.td}>{getTypeIcon(log.type)} {log.type}</td>
                                        <td style={s.td}>{formatDuration(log.duration_minutes)}</td>
                                        <td style={s.td}>{log.calories_burned} kcal</td>
                                        <td style={s.td}>{log.heart_rate_bpm || '—'}</td>
                                        <td style={s.td}><button style={s.deleteBtn} onClick={() => handleDelete(log.id)}>🗑️</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {logs.length > 10 && (
                            <button onClick={() => setShowAll(!showAll)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', marginTop: '15px', fontSize: '13px' }}>
                                {showAll ? 'Show Less' : `View All ${logs.length} Activities →`}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Exercise() {
    return <ProtectedRoute><ExerciseContent /></ProtectedRoute>;
}
