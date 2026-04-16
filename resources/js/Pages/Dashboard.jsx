import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import api from '../lib/axios';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';

const TYPE_ICONS = {
    walking: '🚶', running: '🏃', cycling: '🚴',
    swimming: '🏊', gym: '🏋️', other: '⚡'
};

const formatMins = (mins) => {
    if (!mins) return '0m';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
};

function RingProgress({ pct, color, size = 56 }) {
    const r = (size - 8) / 2;
    const circ = 2 * Math.PI * r;
    const fill = Math.min(pct, 100) / 100 * circ;
    return (
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e5e7eb" strokeWidth="6" />
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
                strokeWidth="6" strokeDasharray={`${fill} ${circ}`}
                strokeLinecap="round" style={{ transition: 'stroke-dasharray .6s ease' }} />
        </svg>
    );
}

function GoalCard({ icon, label, value, goal, pct, met, unit, color }) {
    return (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <RingProgress pct={pct} color={met ? '#16a34a' : color} />
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '2px' }}>{label}</div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#111827', whiteSpace: 'nowrap' }}>
                    {value} {met && <span style={{ fontSize: '14px' }}>✅</span>}
                </div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                    {met ? 'Goal reached!' : `Goal: ${goal} ${unit}`}
                </div>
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
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <p style={{ color: '#9ca3af', fontSize: '14px' }}>Loading your stats...</p>
            </div>
        </div>
    );

    const { daily, weekly, streak, bmi, weight, heart, tips } = stats;
    const bmiColor = { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[bmi?.color] || '#6b7280';
    const allGoalsMet = daily.steps_met && daily.calories_met && daily.active_met;
// ✅ ADD THIS HERE
    // Assuming your 'stats.weight' object contains a 'history' array from the backend
    const chartData = weight.history ? [...weight.history].reverse() : [];


    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            <Navbar />
            <div style={{ padding: '1.5rem', maxWidth: '1000px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', margin: '0 0 2px' }}>
                            {allGoalsMet ? '🎉' : '👋'} Welcome back, {user?.name}!
                        </h2>
                        <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>
                            {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                    {allGoalsMet && (
                        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '8px 14px', fontSize: '13px', color: '#16a34a', fontWeight: '500' }}>
                            🏆 All goals met today!
                        </div>
                    )}
                </div>

                {/* Top row — Streak, BMI, Heart */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.25rem' }}>
                    {/* Streak */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>🔥 Active streak</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '36px', fontWeight: '800', color: '#ea580c', lineHeight: 1 }}>{streak.current_streak}</span>
                            <span style={{ fontSize: '14px', color: '#9ca3af' }}>{streak.current_streak === 1 ? 'day' : 'days'}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#ea580c', marginTop: '6px' }}>{streak.message}</div>
                    </div>

                    {/* BMI */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>⚖️ Body Mass Index</div>
                        {bmi?.bmi ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                                    <span style={{ fontSize: '36px', fontWeight: '800', color: bmiColor, lineHeight: 1 }}>{bmi.bmi}</span>
                                    <span style={{ fontSize: '13px', color: bmiColor, fontWeight: '500' }}>{bmi.category}</span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>Based on height & weight in profile</div>
                            </>
                        ) : (
                            <><div style={{ fontSize: '20px', color: '#9ca3af', fontWeight: '700' }}>—</div>
                            <a href="/profile" style={{ fontSize: '12px', color: '#2563eb' }}>Add height & weight →</a></>
                        )}
                    </div>

                    {/* Heart */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>❤️ Avg resting BPM</div>
                        {heart?.avg_resting_bpm ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                                    <span style={{ fontSize: '36px', fontWeight: '800', color: '#dc2626', lineHeight: 1 }}>{heart.avg_resting_bpm}</span>
                                    <span style={{ fontSize: '13px', fontWeight: '500', color: { green: '#16a34a', blue: '#2563eb', orange: '#d97706', red: '#dc2626' }[heart.zone?.color] || '#6b7280' }}>
                                        {heart.zone?.label}
                                    </span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>Based on last 10 resting BPM logs</div>
                            </>
                        ) : (
                            <><div style={{ fontSize: '20px', color: '#9ca3af', fontWeight: '700' }}>—</div>
                            <a href="/heart-rate" style={{ fontSize: '12px', color: '#2563eb' }}>Log resting heart rate →</a></>
                        )}
                    </div>
                </div>

                {/* Today's activity sessions */}
                {daily.breakdown?.length > 0 && (
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.25rem' }}>
                        <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>
                            📋 Today's exercise sessions
                        </div>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {daily.breakdown.map(b => (
                                <div key={b.type} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px 14px', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '18px' }}>{TYPE_ICONS[b.type]}</span>
                                    <div>
                                        <div style={{ fontSize: '13px', fontWeight: '600', textTransform: 'capitalize', color: '#111827' }}>{b.type}</div>
                                        <div style={{ fontSize: '11px', color: '#6b7280' }}>
                                            {formatMins(b.duration_minutes)} · {b.calories} kcal
                                            {b.distance > 0 ? ` · ${b.distance} km` : ''}
                                            {b.steps > 0 ? ` · ${b.steps.toLocaleString()} steps` : ''}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Today's goals — ring progress */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: 0, color: '#111827' }}>📊 Today's Goals</h3>
                        <a href="/exercise" style={{ fontSize: '12px', color: '#2563eb', textDecoration: 'none' }}>+ Log exercise →</a>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        <GoalCard
                            label="Active time"
                            value={formatMins(daily.active_minutes)}
                            goal={formatMins(daily.active_minutes_goal)}
                            pct={daily.active_pct}
                            met={daily.active_met}
                            unit=""
                            color="#2563eb"
                        />
                        <GoalCard
                            label="Calories burned"
                            value={`${daily.calories} kcal`}
                            goal={daily.calories_goal}
                            pct={daily.calories_pct}
                            met={daily.calories_met}
                            unit="kcal"
                            color="#7c3aed"
                        />
                        <GoalCard
                            label="Steps"
                            value={daily.steps.toLocaleString()}
                            goal={daily.steps_goal.toLocaleString()}
                            pct={daily.steps_pct}
                            met={daily.steps_met}
                            unit="steps"
                            color="#0891b2"
                        />
                    </div>
                </div>

                {/* This week summary */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 2px', color: '#111827' }}>📅 This Week vs Last Week</h3>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: weekly.steps_change_pct > 0 ? '#16a34a' : weekly.steps_change_pct < 0 ? '#dc2626' : '#9ca3af' }}>
                                {weekly.steps_change_pct > 0
                                    ? `↑ ${weekly.steps_change_pct}% more active than last week`
                                    : weekly.steps_change_pct < 0
                                    ? `↓ ${Math.abs(weekly.steps_change_pct)}% less active than last week`
                                    : '→ Same activity level as last week'}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                        {[
                            { label: 'Steps',       thisW: weekly.this_week.steps.toLocaleString(),    lastW: weekly.last_week.steps.toLocaleString(),    icon: '👟' },
                            { label: 'Calories',    thisW: `${weekly.this_week.calories.toLocaleString()} kcal`, lastW: `${weekly.last_week.calories} kcal`, icon: '🔥' },
                            { label: 'Distance',    thisW: `${weekly.this_week.distance} km`,           lastW: `${weekly.last_week.distance} km`,           icon: '📍' },
                            { label: 'Days active', thisW: `${weekly.this_week.days} days`,             lastW: `${weekly.last_week.days} days`,             icon: '📆' },
                        ].map(row => (
                            <div key={row.label} style={{ background: '#f9fafb', borderRadius: '8px', padding: '12px' }}>
                                <div style={{ fontSize: '16px', marginBottom: '4px' }}>{row.icon}</div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '2px' }}>{row.label}</div>
                                <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827' }}>{row.thisW}</div>
                                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Last: {row.lastW}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Steps bar chart */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb', marginBottom: '1.25rem' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 2px' }}>📈 Steps — Last 7 Days</h3>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                            Green bar = step goal reached that day
                        </p>
                    </div>
                    {weekly.daily_breakdown.every(d => d.steps === 0) ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: '13px' }}>
                            No steps logged this week. <a href="/exercise" style={{ color: '#2563eb' }}>Log a walk or run →</a>
                        </div>
                    ) : (
                        <>
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart data={weekly.daily_breakdown} barSize={32}>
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
                            <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '11px', color: '#9ca3af' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#16a34a', display: 'inline-block' }} /> Goal reached
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#2563eb', display: 'inline-block' }} /> Below goal
                                </span>
                            </div>
                        </>
                    )}
                </div>

                {/* Weight + Tips */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>⚖️ Weight Progress</h3>
                        {weight?.change !== null && weight?.change !== undefined ? (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                                    {[
                                        { label: 'Starting', val: `${weight.starting} kg` },
                                        { label: 'Current',  val: `${weight.current} kg` },
                                        { label: 'Change',   val: weight.change_label, color: weight.direction === 'down' ? '#16a34a' : '#dc2626' },
                                    ].map(item => (
                                        <div key={item.label} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>{item.label}</div>
                                            <div style={{ fontSize: '15px', fontWeight: '700', color: item.color || '#111827', marginTop: '3px' }}>{item.val}</div>
                                        </div>
                                    ))}
                                </div>
                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0, background: '#f9fafb', padding: '8px 10px', borderRadius: '8px' }}>
                                    {weight.message}
                                </p>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                                <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '8px' }}>
                                    Log your weight regularly to see progress.
                                </p>
                                <a href="/profile" style={{ fontSize: '13px', color: '#2563eb' }}>Go to Profile → Weight Log</a>
                            </div>
                        )}
                    </div>

                    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 1rem' }}>💡 Health Tips</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {tips.map((tip, i) => (
                                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '10px', background: '#f9fafb', borderRadius: '8px' }}>
                                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{tip.icon}</span>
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
