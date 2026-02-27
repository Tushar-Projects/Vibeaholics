// frontend/src/components/auth/IdScanner.jsx
// Phase 2 — NHCE ID card file picker with preview and status display

import { useState, useRef } from 'react';

/**
 * Props:
 *  - onFileSelect(file: File) — called when user picks a valid image
 *  - scanStatus: 'idle' | 'scanning' | 'success' | 'error'
 *  - errorMsg: string | null
 */
const IdScanner = ({ onFileSelect, scanStatus = 'idle', errorMsg = null }) => {
    const [preview, setPreview] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef(null);

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (JPG, PNG, etc.)');
            return;
        }
        setPreview(URL.createObjectURL(file));
        onFileSelect(file);
    };

    const handleChange = (e) => handleFile(e.target.files[0]);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };

    // ── Status messages ──────────────────────────────────────────────────────
    const statusConfig = {
        idle: null,
        scanning: {
            icon: '🔍',
            text: 'Scanning NHCE ID Card... Please wait.',
            sub: 'Our system is reading your college ID. This may take 10–20 seconds.',
            className: 'scanning',
        },
        success: {
            icon: '✅',
            text: 'NHCE ID Verified!',
            sub: 'Welcome to the NHCE Marketplace.',
            className: 'success',
        },
        error: {
            icon: '❌',
            text: 'Verification Failed',
            sub: errorMsg || 'This ID was not recognized as an NHCE ID card.',
            className: 'error',
        },
    };

    const status = statusConfig[scanStatus];

    return (
        <div className="id-scanner">
            {/* Drop Zone */}
            <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''} ${preview ? 'has-preview' : ''}`}
                onClick={() => scanStatus !== 'scanning' && inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
            >
                {preview ? (
                    <img src={preview} alt="ID Card Preview" className="id-preview-img" />
                ) : (
                    <div className="drop-placeholder">
                        <span className="drop-icon">🪪</span>
                        <p className="drop-label">Click or drag your NHCE ID card here</p>
                        <p className="drop-sub">JPG, PNG — max 5MB</p>
                    </div>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleChange}
                style={{ display: 'none' }}
                disabled={scanStatus === 'scanning'}
            />

            {/* Status Banner */}
            {status && (
                <div className={`scan-status ${status.className}`}>
                    <span className="scan-icon">
                        {scanStatus === 'scanning' ? (
                            <span className="spinner" />
                        ) : (
                            status.icon
                        )}
                    </span>
                    <div>
                        <p className="scan-text">{status.text}</p>
                        <p className="scan-sub">{status.sub}</p>
                    </div>
                </div>
            )}

            {/* Change button after preview is set */}
            {preview && scanStatus !== 'scanning' && (
                <button
                    type="button"
                    className="change-id-btn"
                    onClick={() => {
                        setPreview(null);
                        inputRef.current?.click();
                    }}
                >
                    Choose Different ID
                </button>
            )}
        </div>
    );
};

export default IdScanner;
