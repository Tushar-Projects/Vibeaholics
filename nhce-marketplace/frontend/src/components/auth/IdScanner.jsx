// src/components/auth/IdScanner.jsx
import { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';

const IdScanner = ({ userId, onVerified }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        setFile(f);
        setPreview(URL.createObjectURL(f));
    };

    const handleSubmit = async () => {
        if (!file) return;
        setLoading(true);
        setStatus('');
        try {
            const form = new FormData();
            form.append('idImage', file);
            form.append('userId', userId);
            await axiosInstance.post('/auth/verify-id', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setStatus('✅ ID verified! You are now a trusted NHCE member.');
            onVerified?.();
        } catch (err) {
            setStatus(err.response?.data?.error || '❌ Verification failed. Make sure it\'s your NHCE ID.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="id-scanner">
            <input type="file" accept="image/*" onChange={handleFileChange} />
            {preview && <img src={preview} alt="ID Preview" className="id-preview" />}
            <button onClick={handleSubmit} disabled={!file || loading}>
                {loading ? 'Verifying...' : 'Verify ID'}
            </button>
            {status && <p className="verify-status">{status}</p>}
        </div>
    );
};

export default IdScanner;
