import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function ActivityContent() {
    const [activities, setActivities] = useState([]);
    const [form, setForm] = useState({
        steps: '', distance: '', calories: '', active_minutes: '',
        recorded_date: new Date().toISOString().split('T')[0],
    });
    const [message, setMessage] = useState('');
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => { fetchActivities(); }, []);

    const fetchActivities = async () => {
        const res = await api.get('/api/activities');
        setActivities(res.data);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setMessage(''); setLoading(true);
        try {
            await api.post('/api/activities', form);
            setMessage('Activity logged successfully!');
            setForm({ steps: '', distance: '', calories: '', active_minutes: '',
                recorded_date: new Date().toISOString().split('T')[0] });
            fetchActivities();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to log activity.');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this activity?')) return;
        await api.delete(`/api/activities/${id}`);
        fetchActivities();
    };

    return (
        <div style={styles.page}>
            <Navbar />
            <div style={styles.content}>
                <h2 style={styles.title}>🏃 Activity Log</h2>

                {/* Form */}
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Log Today's Activity</h3>
                    {message && <div style={styles.success}>{message}</div>}
                    {error   && <div style={styles.error}>{error}</div>}
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.formGrid}>
                            {[
                                { name: 'steps',          label: 'Steps',          type: 'number', placeholder: '8000' },
                                { name: 'distance',       label: 'Distance (km)',  type: 'number', placeholder: '5.0' },
                                { name: 'calories',       label: 'Calories Burned',type: 'number', placeholder: '300' },
                                { name: 'active_minutes', label: 'Active Minutes', type: 'number', placeholder: '45' },
                            ].map(field => (
                                <div key={field.name} style={styles.field}>
                                    <label style={styles.label}>{field.label}</label>
                                    <input
                                        style={styles.input}
                                        type={field.type}
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        placeholder={field.placeholder}
                                        required
                                    />
                                </div>
                            ))}
                            <div style={styles.field}>
                                <label style={styles.label}>Date</label>
                                <input
                                    style={styles.input}
                                    type="date"
                                    name="recorded_date"
                                    value={form.recorded_date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <button style={styles.btn} type="submit" disabled={loading}>
                            {loading ? 'Saving...' : '+ Log Activity'}
                        </button>
                    </form>
                </div>

                {/* List */}
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Activity History</h3>
                    {activities.length === 0 ? (
                        <p style={styles.empty}>No activities logged yet.</p>
                    ) : (
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    {['Date','Steps','Distance','Calories','Active Min',''].map(h => (
                                        <th key={h} style={styles.th}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {activities.map(a => (
                                    <tr key={a.id}>
                                        <td style={styles.td}>{a.recorded_date}</td>
                                        <td style={styles.td}>{a.steps?.toLocaleString()}</td>
                                        <td style={styles.td}>{a.distance} km</td>
                                        <td style={styles.td}>{a.calories} kcal</td>
                                        <td style={styles.td}>{a.active_minutes} min</td>
                                        <td style={styles.td}>
                                            <button style={styles.deleteBtn} onClick={() => handleDelete(a.id)}>Delete</button>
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

const styles = {
    page:      { minHeight: '100vh', background: '#f3f4f6' },
    content:   { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
    title:     { fontSize: '22px', fontWeight: '600', margin: '0 0 1.5rem' },
    card:      { background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' },
    cardTitle: { fontSize: '15px', fontWeight: '600', margin: '0 0 1rem' },
    form:      { },
    formGrid:  { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' },
    field:     { display: 'flex', flexDirection: 'column', gap: '6px' },
    label:     { fontSize: '13px', fontWeight: '500', color: '#374151' },
    input:     { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' },
    btn:       { padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    table:     { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
    th:        { textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #e5e7eb', color: '#6b7280', fontWeight: '500' },
    td:        { padding: '10px 12px', borderBottom: '1px solid #f3f4f6', color: '#111827' },
    deleteBtn: { padding: '4px 10px', background: 'transparent', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
    success:   { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    error:     { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' },
    empty:     { color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '2rem' },
};
