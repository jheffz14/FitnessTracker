import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function ProfileContent() {
    const [form, setForm] = useState({
        birthday: '', weight: '', height: '', gender: 'male',
        fitness_goal: 'stay_active', daily_steps_goal: 8000,
        daily_calories_goal: 500, daily_active_minutes_goal: 30,
        target_weight: '',
    });

    const [bmi, setBmi]         = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    // Helper to calculate age from birthday
   const calculateAge = (birthDate) => {
    if (!birthDate) return null;

    // Split "1997-11-05" into [1997, 11, 05]
    const parts = birthDate.split('T')[0].split('-');
    const bYear = parseInt(parts[0], 10);
    const bMonth = parseInt(parts[1], 10);
    const bDay = parseInt(parts[2], 10);

    const today = new Date();
    const tYear = today.getFullYear();
    const tMonth = today.getMonth() + 1; // JS months are 0-11
    const tDay = today.getDate();

    let age = tYear - bYear;
    if (tMonth < bMonth || (tMonth === bMonth && tDay < bDay)) {
        age--;
    }
    return age;
};

useEffect(() => {
    api.get('/api/profile').then(res => {
        const data = res.data;
        // 2. STAGE THE DATA: Force the string to remain a string
        setForm({
            ...data,
            // Strip any timestamp noise (like T00:00:00.000000Z) immediately
            birthday: data.birthday ? data.birthday.split('T')[0] : ''
        });
    }).catch(() => {});

    api.get('/api/stats/summary').then(res => setBmi(res.data.bmi)).catch(() => {});
}, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/profile', form);
            setMessage('Profile saved successfully!');
            api.get('/api/stats/summary').then(res => setBmi(res.data.bmi));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save.');
        } finally { setLoading(false); }
    };

    const bmiColor = { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[bmi?.color] || '#6b7280';

    const s = {
        label:   { display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', marginBottom: '5px' },
        input:   { width: '100%', padding: '10px 12px', background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
        btn:     { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', opacity: loading ? 0.7 : 1 },
        success: { background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        error:   { background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
        card:    { background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' },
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
                        </div>
                    </div>
                )}

                <div style={s.card}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem', color: 'var(--text-main)' }}>Personal Information</h3>
                    {message && <div style={s.success}>{message}</div>}
                    {error   && <div style={s.error}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '14px' }}>
                            {/* Birthday Input with Age Preview */}
                            <div>
                                <label style={s.label}>
                                    Birthday {form.birthday && `(${calculateAge(form.birthday)} years old)`}
                                </label>
                                <input
                                    style={s.input} type="date" name="birthday"
                                    value={form.birthday || ''} onChange={handleChange}
                                />
                            </div>

                            {[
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
            </div>
        </div>
    );
}

export default function Profile() {
    return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}
