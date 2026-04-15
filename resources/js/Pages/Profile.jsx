import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function ProfileContent() {
    // ✅ ALL useState calls must be inside the component function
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
    const [showAllWeights, setShowAllWeights]   = useState(false); // ✅ moved inside
    const [bmi, setBmi]                         = useState(null);
    const [message, setMessage]                 = useState('');
    const [wMessage, setWMessage]               = useState('');
    const [error, setError]                     = useState('');
    const [loading, setLoading]                 = useState(false);

    useEffect(() => {
        api.get('/api/profile').then(res => setForm(res.data)).catch(() => {});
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

   const handleWeightLog = async (e) => {
    e.preventDefault();
    try {
        await api.post('/api/weight-logs', weightForm);
        setWMessage('Weight logged!');
        setWeightForm({ weight: '', recorded_date: new Date().toLocaleDateString('en-CA'), notes: '' });

        // REFRESH DATA HERE
        fetchWeightLogs();
        const res = await api.get('/api/stats/summary'); // Refresh BMI/Summary
        setBmi(res.data.bmi);
    } catch (err) {
        setWMessage('Failed to log weight.');
    }
};
    const handleDeleteWeight = async (id) => {
        if (!confirm('Delete?')) return;
        await api.delete(`/api/weight-logs/${id}`);
        fetchWeightLogs();
    };

    const formatDate = (d) => {
        if (!d) return '—';
        const date = new Date(d);
        if (isNaN(date)) return d;
        return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const bmiColor = { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[bmi?.color] || '#6b7280';

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' }}>👤 Profile & Goals</h2>

                {/* BMI Card */}
                {bmi?.bmi && (
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ textAlign: 'center', minWidth: '80px' }}>
                            <div style={{ fontSize: '36px', fontWeight: '700', color: bmiColor }}>{bmi.bmi}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>BMI</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '15px', fontWeight: '600', color: bmiColor }}>{bmi.category}</div>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                                BMI under 18.5 = Underweight · 18.5–24.9 = Normal · 25–29.9 = Overweight · 30+ = Obese
                            </div>
                            <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                                Based on height & weight saved in your profile
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile form */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>Personal Information</h3>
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

                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '1rem 0' }}>🎯 Daily Goals</h3>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: '-8px 0 12px' }}>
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
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px' }}>⚖️ Weight Log</h3>
                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 1rem' }}>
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
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis
                                        dataKey="recorded_date"
                                        tickFormatter={(d) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                                        axisLine={false} tickLine={false}
                                    />
                                    <YAxis
                                        domain={['auto', 'auto']}
                                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                                        axisLine={false} tickLine={false}
                                    />
                                    <Tooltip
                                        labelFormatter={(d) => formatDate(d)}
                                        formatter={(v) => [`${v} kg`, 'Weight']}
                                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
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
                                                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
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

                            {/* Show more/less button */}
                            {weightLogs.length > 10 && (
                                <div style={{ textAlign: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' }}>
                                    <button
                                        onClick={() => setShowAllWeights(!showAllWeights)}
                                        style={{
                                            padding: '7px 18px', background: 'transparent',
                                            border: '1px solid #d1d5db', borderRadius: '8px',
                                            fontSize: '13px', cursor: 'pointer', color: '#374151'
                                        }}
                                    >
                                        {showAllWeights ? 'Show less ↑' : `Show all ${weightLogs.length} entries ↓`}
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {weightLogs.length === 0 && (
                        <p style={{ color: '#9ca3af', fontSize: '13px', textAlign: 'center', padding: '1rem 0' }}>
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

const s = {
    label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '5px' },
    input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    th:        { textAlign: 'left', padding: '10px 12px', borderBottom: '2px solid #e5e7eb', color: '#6b7280', fontWeight: '500', fontSize: '12px' },
    td:        { padding: '12px', borderBottom: '1px solid #f3f4f6', color: '#111827' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
};
