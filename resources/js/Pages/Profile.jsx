import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function ProfileContent() {
    const [form, setForm] = useState({
        age: '', weight: '', height: '', gender: 'male',
        fitness_goal: 'stay_active', daily_steps_goal: 8000,
        daily_calories_goal: 500, daily_active_minutes_goal: 30,
        target_weight: '',
    });
    const [weightLogs, setWeightLogs]           = useState([]);
    const [weightForm, setWeightForm]           = useState({
        weight: '', recorded_date: new Date().toLocaleDateString('en-CA'), notes: ''
    });
    const [showAllWeights, setShowAllWeights]   = useState(false);
    const [bmi, setBmi]                         = useState(null);
    const [message, setMessage]                 = useState('');
    const [wMessage, setWMessage]               = useState('');
    const [error, setError]                     = useState('');
    const [loading, setLoading]                 = useState(false);

    useEffect(() => {
        api.get('/api/profile').then(res => {
            const { age, weight, height, gender, fitness_goal, daily_steps_goal,
                    daily_calories_goal, daily_active_minutes_goal, target_weight } = res.data;
            setForm({ age, weight, height, gender, fitness_goal, daily_steps_goal,
                      daily_calories_goal, daily_active_minutes_goal, target_weight });
        }).catch(() => {});
        fetchWeightLogs();
        api.get('/api/stats/summary').then(res => setBmi(res.data.bmi)).catch(() => {});
    }, []);

    const fetchWeightLogs = async () => {
        const res = await api.get('/api/weight-logs');
        setWeightLogs(res.data.reverse());
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/profile', form);
            setMessage('Profile saved!');
            api.get('/api/stats/summary').then(res => setBmi(res.data.bmi));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save.');
        } finally { setLoading(false); }
    };

    // --- UPDATED LOGIC ---
    const handleWeightLog = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/weight-logs', weightForm);
            setWMessage('Weight logged!');

            // 1. Instantly update the 'Current Weight' box in the profile form
            setForm(prev => ({ ...prev, weight: weightForm.weight }));

            // 2. Clear the log inputs
            setWeightForm({ weight: '', recorded_date: new Date().toLocaleDateString('en-CA'), notes: '' });

            // 3. Refresh the chart data
            fetchWeightLogs();

            // 4. Fetch the newly recalculated BMI and apply it
            const res = await api.get('/api/stats/summary');
            setBmi(res.data.bmi);
        } catch (err) {
            setWMessage('Failed to log weight.');
        }
    };

    const handleDeleteWeight = async (id) => {
        if (!window.confirm('Delete?')) return;
        await api.delete(`/api/weight-logs/${id}`);
        fetchWeightLogs();

        // Refresh BMI after deletion in case it changes
        const res = await api.get('/api/stats/summary');
        setBmi(res.data.bmi);
    };

    const formatDate = (d) => {
        if (!d) return '—';
        const date = new Date(d);
        if (isNaN(date)) return d;
        return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const bmiColor = { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[bmi?.color] || '#6b7280';

    const s = {
        label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', marginBottom: '5px' },
        input:     { width: '100%', padding: '10px 12px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
        btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
        th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontWeight: '500', fontSize: '12px' },
        td:        { padding: '12px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' },
        deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
        success:   { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        error:     { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        card:      { background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' },
        mutedText: { color: 'var(--text-muted)' },
        mainText:  { color: 'var(--text-main)' },
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem', color: 'var(--text-main)' }}>👤 Profile & Goals</h2>

                {/* BMI Card */}
                {bmi?.bmi && (
                    <div style={{ ...s.card, display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ textAlign: 'center', minWidth: '80px' }}>
                            <div style={{ fontSize: '36px', fontWeight: '700', color: bmiColor }}>{bmi.bmi}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>BMI</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '15px', fontWeight: '600', color: bmiColor }}>{bmi.category}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                BMI under 18.5 = Underweight · 18.5–24.9 = Normal · 25–29.9 = Overweight · 30+ = Obese
                            </div>
                           <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                {bmi?.weight_source === 'weight_log'
                                    ? `Based on latest weight log (${bmi.weight_used} kg) & height in profile`
                                    : 'Based on height & weight saved in your profile'}
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile form */}
                <div style={s.card}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem', color: 'var(--text-main)' }}>Personal Information</h3>
                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '14px' }}>
                            {[
                                { name: 'age',           label: 'Age',                   placeholder: '25',  type: 'number', step: '1' },
                                { name: 'weight',        label: 'Current Weight (kg)',    placeholder: '70',  type: 'number', step: '0.1' },
                                { name: 'height',        label: 'Height (cm)',            placeholder: '175', type: 'number', step: '0.1' },
                                { name: 'target_weight', label: 'Target Weight (kg)',     placeholder: '65',  type: 'number', step: '0.1' },
                            ].map(f => (
                                <div key={f.name}>
                                    <label style={s.label}>{f.label}</label>
                                    <input
                                        style={s.input} type={f.type} step={f.step}
                                        name={f.name} value={form[f.name] || ''}
                                        onChange={handleChange} placeholder={f.placeholder}
                                    />
                                </div>
                            ))}
                            <div>
                                <label style={s.label}>Gender</label>
                                <select style={s.input} name="gender" value={form.gender || 'male'} onChange={handleChange}>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label style={s.label}>Fitness Goal</label>
                                <select style={s.input} name="fitness_goal" value={form.fitness_goal || 'stay_active'} onChange={handleChange}>
                                    <option value="lose_weight">Lose Weight</option>
                                    <option value="build_muscle">Build Muscle</option>
                                    <option value="improve_endurance">Improve Endurance</option>
                                    <option value="stay_active">Stay Active</option>
                                </select>
                            </div>
                        </div>

                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '1rem 0', color: 'var(--text-main)' }}>🎯 Daily Goals</h3>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '-8px 0 12px' }}>
                            These targets are used on your dashboard to track daily progress.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '14px' }}>
                            {[
                                { name: 'daily_steps_goal',          label: 'Steps Goal',          placeholder: '8000' },
                                { name: 'daily_calories_goal',       label: 'Calories Goal (kcal)', placeholder: '500' },
                                { name: 'daily_active_minutes_goal', label: 'Active Time Goal (min)', placeholder: '30' },
                            ].map(f => (
                                <div key={f.name}>
                                    <label style={s.label}>{f.label}</label>
                                    <input
                                        style={s.input} type="number" name={f.name}
                                        value={form[f.name] || ''} onChange={handleChange}
                                        placeholder={f.placeholder}
                                    />
                                </div>
                            ))}
                        </div>
                        <button style={s.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Profile'}
                        </button>
                    </form>
                </div>

                {/* Weight Log */}
                <div style={s.card}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px', color: 'var(--text-main)' }}>⚖️ Weight Log</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 1rem' }}>
                        Log your weight regularly to track progress over time. The chart will appear after 2+ entries.
                    </p>
                    {wMessage && <div style={s.success}>{wMessage}</div>}

                    {/* Log form */}
                    <form onSubmit={handleWeightLog} style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '120px' }}>
                            <label style={s.label}>Weight (kg)</label>
                            <input
                                style={s.input} type="number" step="0.1"
                                value={weightForm.weight} placeholder="70.5" required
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
                                value={weightForm.notes} placeholder="After morning run..."
                                onChange={e => setWeightForm({ ...weightForm, notes: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button style={s.btn} type="submit">+ Log</button>
                        </div>
                    </form>

                    {/* Weight chart */}
                    {weightLogs.length >= 2 && (
                        <div style={{ marginBottom: '1rem' }}>
                            <ResponsiveContainer width="100%" height={180}>
                                <LineChart data={weightLogs}>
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
                                    <Line dataKey="weight" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {/* Weight history table */}
                    {weightLogs.length > 0 && (
                        <>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginTop: '1rem' }}>
                                <thead>
                                    <tr>
                                        {['Date', 'Weight', 'Notes', ''].map(h => (
                                            <th key={h} style={s.th}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...weightLogs].reverse()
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

                            {weightLogs.length > 10 && (
                                <div style={{ textAlign: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                                    <button
                                        onClick={() => setShowAllWeights(!showAllWeights)}
                                        style={{
                                            padding: '7px 18px', background: 'transparent',
                                            border: '1px solid var(--border-color)', borderRadius: '8px',
                                            fontSize: '13px', cursor: 'pointer', color: 'var(--text-main)'
                                        }}
                                    >
                                        {showAllWeights ? 'Show less ↑' : `Show all ${weightLogs.length} entries ↓`}
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {weightLogs.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '1rem 0' }}>
                            No weight entries yet. Log your first one above!
                        </p>
                    )}
                </div>

            </div>
        </div>
    );
}

export default function Profile() {
    return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}
