import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

function DashboardContent() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        activities: 0,
        workouts: 0,
        heartRates: 0,
    });

    useEffect(() => {
        // Fetch summary counts
        Promise.all([
            api.get('/api/activities'),
            api.get('/api/workouts'),
            api.get('/api/heart-rates'),
        ]).then(([activities, workouts, heartRates]) => {
            setStats({
                activities: activities.data.length,
                workouts:   workouts.data.length,
                heartRates: heartRates.data.length,
            });
        });
    }, []);

    const cards = [
        { label: 'Activities Logged', value: stats.activities, icon: '🏃', href: '/activities' },
        { label: 'Workouts Done',     value: stats.workouts,   icon: '💪', href: '/workouts' },
        { label: 'Heart Rate Logs',   value: stats.heartRates, icon: '❤️', href: '/heart-rate' },
    ];

    return (
        <div style={styles.page}>
            <Navbar />
            <div style={styles.content}>
                <h2 style={styles.greeting}>Welcome back, {user?.name}! 👋</h2>
                <p style={styles.sub}>Here's your fitness summary</p>

                <div style={styles.grid}>
                    {cards.map(card => (
                        <a key={card.label} href={card.href} style={styles.card}>
                            <span style={styles.cardIcon}>{card.icon}</span>
                            <span style={styles.cardValue}>{card.value}</span>
                            <span style={styles.cardLabel}>{card.label}</span>
                        </a>
                    ))}
                </div>

                <div style={styles.quickLinks}>
                    <h3 style={styles.sectionTitle}>Quick Actions</h3>
                    <div style={styles.btnRow}>
                        <a href="/activities" style={styles.actionBtn}>+ Log Activity</a>
                        <a href="/workouts"   style={styles.actionBtn}>+ Log Workout</a>
                        <a href="/heart-rate" style={styles.actionBtn}>+ Log Heart Rate</a>
                        <a href="/profile"    style={styles.actionBtn}>Edit Profile</a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard() {
    return <ProtectedRoute><DashboardContent /></ProtectedRoute>;
}

const styles = {
    page:         { minHeight: '100vh', background: '#f3f4f6' },
    content:      { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
    greeting:     { fontSize: '22px', fontWeight: '600', margin: '0 0 4px' },
    sub:          { color: '#6b7280', fontSize: '14px', margin: '0 0 2rem' },
    grid:         { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '2rem' },
    card:         { background: '#fff', borderRadius: '12px', padding: '1.5rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', border: '1px solid #e5e7eb', transition: 'box-shadow .2s' },
    cardIcon:     { fontSize: '28px' },
    cardValue:    { fontSize: '32px', fontWeight: '700', color: '#111827' },
    cardLabel:    { fontSize: '13px', color: '#6b7280', textAlign: 'center' },
    quickLinks:   { background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' },
    sectionTitle: { fontSize: '15px', fontWeight: '600', margin: '0 0 1rem' },
    btnRow:       { display: 'flex', gap: '10px', flexWrap: 'wrap' },
    actionBtn:    { padding: '8px 16px', background: '#2563eb', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: '500' },
};
