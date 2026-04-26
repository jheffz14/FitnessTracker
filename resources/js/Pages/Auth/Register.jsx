import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import api from '../../lib/axios';

export default function Register() {
    // Step 1: Registration form
    const [form, setForm] = useState({
        name: '', email: '', password: '', password_confirmation: '', gender: 'male'
    });

    // Step 2: OTP verification
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('register'); // 'register' or 'verify-otp'

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // OTP Countdown & Request Limit
    const [countdown, setCountdown] = useState(0);
    const [requestCount, setRequestCount] = useState(0);
    const MAX_REQUESTS = 3;

    // Countdown timer effect
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(timer);
    }, [countdown]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Step 1: Submit registration form
    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (form.password !== form.password_confirmation) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/api/register', {
                name: form.name,
                email: form.email,
                password: form.password,
                password_confirmation: form.password_confirmation,
                gender: form.gender,
            });

            if (response.data.success) {
                setMessage('OTP sent to your email');
                setStep('verify-otp');
                setRequestCount(1);
                setCountdown(300); // 5 minute countdown
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (otp.length !== 6) {
            setError('OTP must be 6 digits');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/api/verify-otp', {
                email: form.email,
                code: otp,
            });

            if (response.data.success) {
                // Store token and redirect
                localStorage.setItem('token', response.data.token);
                router.visit('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'OTP verification failed.');
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOtp = async () => {
        // Check request limit
        if (requestCount >= MAX_REQUESTS) {
            setError(`Maximum ${MAX_REQUESTS} OTP requests reached. Please try again later.`);
            return;
        }

        setError('');
        setMessage('');
        setLoading(true);

        try {
            const response = await api.post('/api/resend-otp', {
                email: form.email,
            });

            if (response.data.success) {
                setMessage('OTP resent to your email');
                setOtp('');
                setRequestCount(requestCount + 1);
                setCountdown(60); // Reset countdown to 60
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend OTP.');
        } finally {
            setLoading(false);
        }
    };

    // Back to registration form
    const handleBack = () => {
        setStep('register');
        setOtp('');
        setError('');
        setMessage('');
        setCountdown(0);
        setRequestCount(0);
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Fitness Tracker</h1>
                <p style={styles.subtitle}>Create your account</p>

                {error && <div style={styles.error}>{error}</div>}
                {message && <div style={styles.message}>{message}</div>}

                {/* Step 1: Registration Form */}
                {step === 'register' && (
                    <form onSubmit={handleRegisterSubmit}>
                        <div style={styles.field}>
                            <label style={styles.label}>Name</label>
                            <input
                                style={styles.input}
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Your name"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Email</label>
                            <input
                                style={styles.input}
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Password</label>
                            <input
                                style={styles.input}
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Min. 8 characters"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Confirm Password</label>
                            <input
                                style={styles.input}
                                type="password"
                                name="password_confirmation"
                                value={form.password_confirmation}
                                onChange={handleChange}
                                placeholder="Repeat password"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Gender</label>
                            <select
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                                style={styles.input}
                                disabled={loading}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <button style={styles.button} type="submit" disabled={loading}>
                            {loading ? 'Sending OTP...' : 'Next: Verify Email'}
                        </button>
                    </form>
                )}

                {/* Step 2: OTP Verification */}
                {step === 'verify-otp' && (
                    <form onSubmit={handleOtpSubmit}>
                        <div style={styles.field}>
                            <label style={styles.label}>Email OTP Code</label>
                            <p style={styles.helperText}>
                                Enter the 6-digit code sent to <strong>{form.email}</strong>
                            </p>
                            <input
                                style={styles.otpInput}
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000000"
                                maxLength="6"
                                required
                                disabled={loading}
                            />
                        </div>

                        <button style={styles.button} type="submit" disabled={loading || otp.length !== 6}>
                            {loading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        {/* Countdown Timer & Request Limit Info */}
                        <div style={styles.timerContainer}>
                            <div style={styles.timerInfo}>
                                <span style={styles.timerLabel}>
                                    {countdown > 0 ? `Resend in ${countdown}s` : 'Ready to resend'}
                                </span>
                                <span style={styles.requestCount}>
                                    {requestCount}/{MAX_REQUESTS} requests
                                </span>
                            </div>
                        </div>

                        <div style={styles.otpActions}>
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={loading || countdown > 0 || requestCount >= MAX_REQUESTS}
                                style={{
                                    ...styles.linkButton,
                                    opacity: (countdown > 0 || requestCount >= MAX_REQUESTS) ? 0.5 : 1,
                                    cursor: (countdown > 0 || requestCount >= MAX_REQUESTS) ? 'not-allowed' : 'pointer',
                                }}
                            >
                                Resend OTP
                            </button>
                            <span style={styles.separator}>•</span>
                            <button
                                type="button"
                                onClick={handleBack}
                                disabled={loading}
                                style={styles.linkButton}
                            >
                                Back
                            </button>
                        </div>
                    </form>
                )}

                {step === 'register' && (
                    <p style={styles.link}>
                        Already have an account?{' '}
                        <a href="/login">Sign in</a>
                    </p>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' },
    card: { background: '#fff', padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
    title: { fontSize: '24px', fontWeight: '600', margin: '0 0 4px', textAlign: 'center' },
    subtitle: { color: '#6b7280', textAlign: 'center', margin: '0 0 24px', fontSize: '14px' },
    field: { marginBottom: '16px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' },
    input: { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    otpInput: { width: '100%', padding: '12px', border: '2px solid #2563eb', borderRadius: '8px', fontSize: '24px', fontWeight: '600', letterSpacing: '4px', textAlign: 'center', boxSizing: 'border-box', fontFamily: 'monospace' },
    button: { width: '100%', padding: '11px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '500', cursor: 'pointer', marginTop: '8px' },
    error: { background: '#fef2f2', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
    message: { background: '#f0fdf4', color: '#16a34a', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
    link: { textAlign: 'center', fontSize: '13px', color: '#6b7280', marginTop: '16px' },
    helperText: { fontSize: '12px', color: '#6b7280', margin: '0 0 8px' },
    timerContainer: { background: '#f9fafb', padding: '12px', borderRadius: '8px', marginTop: '12px', marginBottom: '12px' },
    timerInfo: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    timerLabel: { fontSize: '13px', fontWeight: '500', color: '#2563eb' },
    requestCount: { fontSize: '12px', color: '#6b7280', background: '#fff', padding: '4px 8px', borderRadius: '4px', border: '1px solid #e5e7eb' },
    otpActions: { display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px', fontSize: '13px' },
    linkButton: { background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '13px', padding: '0' },
    separator: { color: '#d1d5db' },
};

