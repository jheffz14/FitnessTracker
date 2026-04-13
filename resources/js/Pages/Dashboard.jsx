import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const formatMinutes = (mins) => {
    if (!mins) return '0m';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
};

function GoalRow({ label, value, goal, pct, met, unit }) {
    return (
        <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#374151' }}>{label}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: met ? '#16a34a' : '#111827' }}>
                    {value} / {goal} {unit} {met ? '✅' : ''}
                </span>
            </div>
            <div style={{ height: '8px', background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                    height: '100%', width: `${pct}%`,
                    background: met ? '#16a34a' : pct > 50 ? '#2563eb' : '#93c5fd',
                    borderRadius: '999px', transition: 'width .6s ease'
                }} />
            </div>
            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '3px' }}>
                {met ? 'Goal reached!' : `${pct}% — ${goal - value > 0 ? `${(goal - value).toLocaleString()} ${unit} to go` : 'Done!'}`}
            </div>
        </div>
    );
}

function DashboardContent() {
    const { user } = useAuth();
    const [stats, setStats]     = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/api/stats/summary')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', flexDirection: 'column', gap: '12px' }}>
                <div style={{ width: '32px', height: '32px', border: '3px solid #e5e7eb', borderTop: '3px solid #2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#9ca3af', fontSize: '14px' }}>Loading your stats...</p>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        </div>
    );

    const { daily, weekly, streak, bmi, weight, heart, tips } = stats;
    const bmiColor = { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[bmi?.color] || '#6b7280';

    const allGoalsMet = daily.steps_met && daily.calories_met && daily.active_met;

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h2 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 4px' }}>
                            {allGoalsMet ? '🎉' : '👋'} Welcome back, {user?.name}!
                        </h2>
                        <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                    {allGoalsMet && (
                        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '8px 16px', fontSize: '13px', color: '#16a34a', fontWeight: '500' }}>
                            🏆 All goals met today!
                        </div>
                    )}
                </div>

                {/* Top 3 stat cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
                    {/* Streak */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>🔥 Active streak</div>
                        <div style={{ fontSize: '32px', fontWeight: '700', color: '#ea580c' }}>{streak.current_streak}</div>
                        <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                            {streak.current_streak === 1 ? 'day' : 'days'} in a row
                        </div>
                        <div style={{ fontSize: '12px', color: '#ea580c', marginTop: '4px' }}>{streak.message}</div>
                    </div>

                    {/* BMI */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>⚖️ Body Mass Index</div>
                        {bmi?.bmi ? (
                            <>
                                <div style={{ fontSize: '32px', fontWeight: '700', color: bmiColor }}>{bmi.bmi}</div>
                                <div style={{ fontSize: '12px', color: bmiColor, marginTop: '4px', fontWeight: '500' }}>{bmi.category}</div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>
                                    Based on height & weight in profile
                                </div>
                            </>
                        ) : (
                            <>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: '#9ca3af' }}>—</div>
                                <a href="/profile" style={{ fontSize: '12px', color: '#2563eb' }}>Add height & weight →</a>
                            </>
                        )}
                    </div>

                    {/* Heart rate */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>❤️ Avg resting BPM</div>
                        {heart?.avg_resting_bpm ? (
                            <>
                                <div style={{ fontSize: '32px', fontWeight: '700', color: '#dc2626' }}>{heart.avg_resting_bpm}</div>
                                <div style={{ fontSize: '12px', marginTop: '4px', fontWeight: '500', color: { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[heart.zone?.color] || '#6b7280' }}>
                                    {heart.zone?.label}
                                </div>
                            </>
                        ) : (
                            <>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: '#9ca3af' }}>—</div>
                                <a href="/heart-rate" style={{ fontSize: '12px', color: '#2563eb' }}>Log heart rate →</a>
                            </>
                        )}
                    </div>
                </div>

                {/* Today's goals + This week side by side */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '1.5rem' }}>

                    {/* Today's goals */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1.25rem', color: '#111827' }}>
                            📊 Today's Goals
                        </h3>
                        <GoalRow
                            label="Steps"
                            value={daily.steps.toLocaleString()}
                            goal={daily.steps_goal.toLocaleString()}
                            pct={daily.steps_pct}
                            met={daily.steps_met}
                            unit="steps"
                        />
                        <GoalRow
                            label="Calories burned"
                            value={daily.calories}
                            goal={daily.calories_goal}
                            pct={daily.calories_pct}
                            met={daily.calories_met}
                            unit="kcal"
                        />
                        <GoalRow
                            label="Active time"
                            value={formatMinutes(daily.active_minutes)}
                            goal={formatMinutes(daily.active_minutes_goal)}
                            pct={daily.active_pct}
                            met={daily.active_met}
                            unit=""
                        />
                        <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '12px', marginTop: '4px' }}>
                            <a href="/activities" style={{ fontSize: '13px', color: '#2563eb', textDecoration: 'none' }}>
                                + Log activity →
                            </a>
                        </div>
                    </div>

                    {/* This week vs last week */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px', color: '#111827' }}>
                            📅 This Week vs Last Week
                        </h3>
                        <div style={{ fontSize: '12px', color: weekly.steps_change_pct > 0 ? '#16a34a' : weekly.steps_change_pct < 0 ? '#dc2626' : '#9ca3af', marginBottom: '1rem', fontWeight: '500' }}>
                            {weekly.steps_change_pct > 0 ? `↑ ${weekly.steps_change_pct}% more active` : weekly.steps_change_pct < 0 ? `↓ ${Math.abs(weekly.steps_change_pct)}% less active` : '→ Same as last week'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            {[
                                { label: 'Total steps',   thisW: weekly.this_week.steps.toLocaleString(),    lastW: weekly.last_week.steps.toLocaleString() },
                                { label: 'Calories',      thisW: weekly.this_week.calories.toLocaleString(), lastW: weekly.last_week.calories.toLocaleString() },
                                { label: 'Distance',      thisW: `${weekly.this_week.distance} km`,          lastW: `${weekly.last_week.distance} km` },
                                { label: 'Days active',   thisW: `${weekly.this_week.days} days`,            lastW: `${weekly.last_week.days} days` },
                            ].map(row => (
                                <div key={row.label} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px 12px' }}>
                                    <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '3px' }}>{row.label}</div>
                                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>{row.thisW}</div>
                                    <div style={{ fontSize: '11px', color: '#9ca3af' }}>Last week: {row.lastW}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 7-day steps bar chart */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 2px' }}>📈 Steps — Last 7 Days</h3>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                            Dashed line shows your daily step goal
                        </p>
                    </div>
                    {weekly.daily_breakdown.every(d => d.steps === 0) ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: '13px' }}>
                            No activity data yet this week. <a href="/activities" style={{ color: '#2563eb' }}>Log your first activity →</a>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={weekly.daily_breakdown} barSize={36}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    formatter={(v) => [v.toLocaleString() + ' steps', '']}
                                    labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label}
                                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                                />
                                <Bar dataKey="steps" radius={[4, 4, 0, 0]}>
                                    {weekly.daily_breakdown.map((entry, i) => (
                                        <Cell key={i} fill={entry.steps >= (daily?.steps_goal || 8000) ? '#16a34a' : '#2563eb'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                    <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '11px', color: '#9ca3af' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#16a34a', display: 'inline-block' }} /> Goal reached
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#2563eb', display: 'inline-block' }} /> Below goal
                        </span>
                    </div>
                </div>

                {/* Weight progress + Health tips */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>

                    {/* Weight */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>⚖️ Weight Progress</h3>
                        {weight?.change !== null && weight?.change !== undefined ? (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>Starting</div>
                                        <div style={{ fontSize: '22px', fontWeight: '700' }}>{weight.starting} <span style={{ fontSize: '13px', color: '#9ca3af' }}>kg</span></div>
                                    </div>
                                    <div style={{ fontSize: '24px', alignSelf: 'center', color: '#e5e7eb' }}>→</div>
                                    <div>
                                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>Current</div>
                                        <div style={{ fontSize: '22px', fontWeight: '700' }}>{weight.current} <span style={{ fontSize: '13px', color: '#9ca3af' }}>kg</span></div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>Change</div>
                                        <div style={{ fontSize: '22px', fontWeight: '700', color: weight.direction === 'down' ? '#16a34a' : '#dc2626' }}>
                                            {weight.direction === 'down' ? '▼' : '▲'} {Math.abs(weight.change)} kg
                                        </div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '13px', color: '#6b7280', background: '#f9fafb', borderRadius: '8px', padding: '10px 12px' }}>
                                    {weight.message}
                                </div>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                                <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '8px' }}>
                                    Log your weight regularly to track progress over time.
                                </p>
                                <a href="/profile" style={{ fontSize: '13px', color: '#2563eb' }}>Go to Profile → Weight Log</a>
                            </div>
                        )}
                    </div>

                    {/* Health tips */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>💡 Today's Health Tips</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {tips.map((tip, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '10px', background: '#f9fafb', borderRadius: '8px' }}>
                                    <span style={{ fontSize: '18px', flexShrink: 0 }}>{tip.icon}</span>
                                    <span style={{ fontSize: '13px', color: '#374151', lineHeight: '1.5' }}>{tip.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default function Dashboard() {
    return <ProtectedRoute><DashboardContent /></ProtectedRoute>;
}
