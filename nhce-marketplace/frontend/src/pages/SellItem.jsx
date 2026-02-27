// frontend/src/pages/SellItem.jsx
// Phase 6 — Sell item form with Cloudinary upload + optional auction toggle

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];
const CONDITIONS = ['New', 'Good', 'Fair'];

const SellItem = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [form, setForm] = useState({
        title: '',
        description: '',
        price: '',
        dept: user?.dept || 'CSE',
        condition: 'Good',
        isAuction: false,
        auctionDays: '3',
        startPrice: '',
    });
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleImages = (e) => {
        const files = Array.from(e.target.files).slice(0, 5);
        setImages(files);
        setPreviews(files.map((f) => URL.createObjectURL(f)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.title.trim()) return setError('Title is required.');
        if (!form.price || parseFloat(form.price) <= 0) return setError('Enter a valid price.');
        if (form.isAuction && (!form.startPrice || parseFloat(form.startPrice) <= 0))
            return setError('Enter a valid starting bid for the auction.');

        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.append('title', form.title.trim());
            fd.append('description', form.description.trim());
            fd.append('price', form.price);
            fd.append('dept', form.dept);
            fd.append('condition', form.condition);
            fd.append('isAuction', form.isAuction ? 'true' : 'false');
            if (form.isAuction) {
                fd.append('startPrice', form.startPrice);
                fd.append('auctionDays', form.auctionDays);
            }
            images.forEach((img) => fd.append('images', img));

            await axiosInstance.post('/products', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            navigate(`/feed/${form.dept}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to list product. Try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="sell-page">
            <div className="sell-card">
                <h1 className="sell-title">🦜 List an Item</h1>
                <p className="sell-subtitle">Fill in the details and reach your campus community</p>

                <form className="sell-form" onSubmit={handleSubmit}>
                    {/* Title */}
                    <div className="form-group">
                        <label className="form-label">Title *</label>
                        <input
                            className="form-input"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="e.g. Casio FX-991ES Plus Calculator"
                            maxLength={120}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            className="form-input"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Condition details, reason for selling, included accessories…"
                            rows={4}
                            maxLength={1000}
                        />
                    </div>

                    {/* Price + Condition row */}
                    <div className="sell-row">
                        <div className="form-group">
                            <label className="form-label">Price (₹) *</label>
                            <input
                                className="form-input"
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                placeholder="500"
                                min="1"
                                step="1"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Condition</label>
                            <select className="form-input" name="condition" value={form.condition} onChange={handleChange}>
                                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Department */}
                    <div className="form-group">
                        <label className="form-label">Department</label>
                        <select className="form-input" name="dept" value={form.dept} onChange={handleChange}>
                            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    {/* Image Upload */}
                    <div className="form-group">
                        <label className="form-label">Photos (up to 5)</label>
                        <label className="img-upload-label">
                            <span>📷 Choose photos</span>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="img-upload-input"
                                onChange={handleImages}
                            />
                        </label>
                        {previews.length > 0 && (
                            <div className="img-previews">
                                {previews.map((src, i) => (
                                    <img key={i} src={src} alt={`preview-${i}`} className="img-preview-thumb" />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Auction Toggle */}
                    <div className="form-group auction-toggle-wrap">
                        <label className="toggle-label">
                            <input
                                type="checkbox"
                                name="isAuction"
                                checked={form.isAuction}
                                onChange={handleChange}
                                className="toggle-checkbox"
                            />
                            <span className="toggle-track">
                                <span className="toggle-thumb" />
                            </span>
                            <span className="toggle-text">🔨 List as Live Auction</span>
                        </label>
                    </div>

                    {/* Auction fields */}
                    {form.isAuction && (
                        <div className="auction-fields sell-row">
                            <div className="form-group">
                                <label className="form-label">Starting Bid (₹) *</label>
                                <input
                                    className="form-input"
                                    type="number"
                                    name="startPrice"
                                    value={form.startPrice}
                                    onChange={handleChange}
                                    placeholder="100"
                                    min="1"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Duration</label>
                                <select className="form-input" name="auctionDays" value={form.auctionDays} onChange={handleChange}>
                                    {['1', '2', '3', '5', '7'].map((d) => (
                                        <option key={d} value={d}>{d} day{d !== '1' ? 's' : ''}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {error && <div className="alert alert-error">{error}</div>}

                    <button type="submit" className="btn-primary btn-full" disabled={submitting}>
                        {submitting
                            ? <><span className="btn-spinner" /> Uploading…</>
                            : '🚀 Publish Listing'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SellItem;
