// frontend/src/pages/Register.jsx
// Phase 3 (fix) — Rebranded to Parrot

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import IdScanner from '../components/auth/IdScanner';

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];
const STEPS = { INFO: 1, SCAN: 2 };

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(STEPS.INFO);
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', dept: 'CSE', phone: '' });
    const [scanStatus, setScanStatus] = useState('idle');
    const [error, setError] = useState('');

    const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleNextStep = (e) => {
        e.preventDefault();
        setError('');
        if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
        if (form.password.length < 6) return setError('Password must be at least 6 characters.');
        setStep(STEPS.SCAN);
    };

    const handleIdFileSelect = async (file) => {
        setError('');
        setScanStatus('scanning');
        try {
            await register(
                { name: form.name, email: form.email, password: form.password, dept: form.dept, phone: form.phone },
                file
            );
            setScanStatus('success');
            setTimeout(() => navigate('/feed/CSE'), 1500);
        } catch (err) {
            const serverError = err.response?.data?.error || 'Registration failed. Please try again.';
            const scannedText = err.response?.data?.scannedText;
            setScanStatus('error');
            setError(scannedText ? `${serverError}\n\nDetected text: "${scannedText}"` : serverError);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card auth-card--wide">
                <div className="auth-header">
                    <span className="auth-logo">🦜</span>
                    <h1>Parrot</h1>
                    <p>For NHCE students, by NHCE students.</p>
                </div>

                <div className="step-indicator">
                    <div className={`step ${step >= STEPS.INFO ? 'active' : ''}`}>
                        <span>1</span> Account Info
                    </div>
                    <div className="step-divider" />
                    <div className={`step ${step >= STEPS.SCAN ? 'active' : ''}`}>
                        <span>2</span> NHCE ID Scan
                    </div>
                </div>

                {step === STEPS.INFO && (
                    <>
                        <h2>Create your account</h2>
                        {error && <div className="alert alert-error">⚠️ {error}</div>}
                        <form onSubmit={handleNextStep} noValidate>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="reg-name">Full Name</label>
                                    <input id="reg-name" type="text" placeholder="Arjun Sharma" value={form.name} onChange={set('name')} required />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="reg-dept">Department</label>
                                    <select id="reg-dept" value={form.dept} onChange={set('dept')}>
                                        {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label htmlFor="reg-email">College Email</label>
                                <input id="reg-email" type="email" placeholder="you@nhce.edu" value={form.email} onChange={set('email')} required autoComplete="email" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="reg-phone">Phone (optional, for SMS alerts)</label>
                                <input id="reg-phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="reg-pass">Password</label>
                                    <input id="reg-pass" type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} required autoComplete="new-password" />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="reg-confirm">Confirm Password</label>
                                    <input id="reg-confirm" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} required autoComplete="new-password" />
                                </div>
                            </div>
                            <button type="submit" className="btn-primary btn-full">Continue to ID Scan →</button>
                        </form>
                        <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
                    </>
                )}

                {step === STEPS.SCAN && (
                    <>
                        <h2>Scan your NHCE ID Card</h2>
                        <p className="scan-intro">
                            Upload a clear photo of your New Horizon College of Engineering student ID. Parrot uses OCR to verify your campus membership automatically.
                        </p>
                        {error && <div className="alert alert-error" style={{ whiteSpace: 'pre-line' }}>⚠️ {error}</div>}
                        <IdScanner onFileSelect={handleIdFileSelect} scanStatus={scanStatus} errorMsg={error} />
                        {scanStatus !== 'scanning' && scanStatus !== 'success' && (
                            <button type="button" className="btn-ghost btn-full" onClick={() => { setStep(STEPS.INFO); setError(''); setScanStatus('idle'); }}>
                                ← Back to Account Info
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Register;
