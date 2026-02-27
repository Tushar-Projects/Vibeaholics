// frontend/src/pages/Login.jsx
// Phase 3 (fix) — Rebranded to Parrot

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form);
            navigate('/feed/CSE');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-logo">🦜</span>
                    <h1>Parrot</h1>
                    <p>Campus-exclusive buy &amp; sell for NHCE</p>
                </div>

                <h2>Welcome back</h2>

                {error && (
                    <div className="alert alert-error" role="alert">⚠️ {error}</div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label htmlFor="login-email">College Email</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="you@nhce.edu"
                            value={form.email}
                            onChange={set('email')}
                            disabled={loading}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Your password"
                            value={form.password}
                            onChange={set('password')}
                            disabled={loading}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button type="submit" className="btn-primary btn-full" disabled={loading}>
                        {loading ? <><span className="btn-spinner" /> Logging in...</> : 'Login'}
                    </button>
                </form>

                <p className="auth-footer">
                    New to Parrot?{' '}
                    <Link to="/register">Create an account with your NHCE ID</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
