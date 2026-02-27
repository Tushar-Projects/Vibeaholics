// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import IdScanner from '../components/auth/IdScanner';

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];

const Register = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', dept: 'CSE' });
    const [step, setStep] = useState(1); // 1 = form, 2 = ID scan
    const [userId, setUserId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { data } = await axiosInstance.post('/auth/register', form);
            login(data.user, data.token);
            setUserId(data.user.id);
            setStep(2); // Move to ID scan step
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleVerified = () => navigate('/');

    return (
        <div className="auth-container">
            <h1>NHCE Marketplace</h1>

            {step === 1 && (
                <>
                    <h2>Create Account</h2>
                    {error && <p className="error">{error}</p>}
                    <form onSubmit={handleRegister}>
                        <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        <input type="email" placeholder="College Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        <input type="password" placeholder="Create Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                        <select value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })}>
                            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                        </select>
                        <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
                    </form>
                    <p>Already have an account? <Link to="/login">Login</Link></p>
                </>
            )}

            {step === 2 && (
                <>
                    <h2>Verify Your NHCE ID</h2>
                    <p>Upload a photo of your college ID card to start buying and selling.</p>
                    <IdScanner userId={userId} onVerified={handleVerified} />
                    <button className="skip-btn" onClick={() => navigate('/')}>Skip for now</button>
                </>
            )}
        </div>
    );
};

export default Register;
