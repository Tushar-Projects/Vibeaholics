// frontend/src/pages/Checkout.jsx
// Phase 6 — Mock payment page

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState('');

    // Dummy card form state
    const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });

    useEffect(() => {
        axiosInstance.get(`/products/${id}`)
            .then(({ data }) => setProduct(data))
            .catch(() => setError('Product not found.'))
            .finally(() => setLoading(false));
    }, [id]);

    const formatCard = (val) =>
        val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    const formatExpiry = (val) =>
        val.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2');

    const handleCardChange = (e) => {
        const { name, value } = e.target;
        setCard((prev) => ({
            ...prev,
            [name]: name === 'number' ? formatCard(value)
                : name === 'expiry' ? formatExpiry(value)
                    : value,
        }));
    };

    const handlePay = async (e) => {
        e.preventDefault();
        setError('');
        if (!card.name.trim()) return setError('Enter the cardholder name.');
        if (card.number.replace(/\s/g, '').length < 16) return setError('Enter a valid 16-digit card number.');
        if (card.expiry.length < 5) return setError('Enter a valid expiry (MM/YY).');
        if (card.cvv.length < 3) return setError('Enter a valid CVV.');

        setPaying(true);
        try {
            await axiosInstance.post(`/products/${id}/pay`);
            // Redirect with success message via query param (ToastAlerts can pick this up)
            navigate(`/feed/${product.dept}?toast=Payment+successful!+You+just+bought+${encodeURIComponent(product.title)}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Payment failed. Please try again.');
            setPaying(false);
        }
    };

    if (loading) return (
        <div className="checkout-page">
            <div className="checkout-card">
                {[260, 120, 80, 200].map((w, i) => (
                    <div key={i} className="skeleton" style={{ height: 20, width: w, marginBottom: 14 }} />
                ))}
            </div>
        </div>
    );

    if (error && !product) return (
        <div className="checkout-page">
            <div className="alert alert-error" style={{ maxWidth: 480, margin: '40px auto' }}>{error}</div>
        </div>
    );

    const discountedPrice = product?.groupBuy?.isUnlocked
        ? product.price * (1 - product.groupBuy.discount / 100)
        : product?.price;

    return (
        <div className="checkout-page">
            <div className="checkout-layout">
                {/* ── Left: Order Summary ─────────────────────────────────── */}
                <div className="checkout-summary">
                    <h2 className="checkout-section-title">Order Summary</h2>

                    <div className="checkout-product">
                        {product.images?.[0] ? (
                            <img src={product.images[0]} alt={product.title} className="checkout-product-img" />
                        ) : (
                            <div className="checkout-product-no-img">📦</div>
                        )}
                        <div className="checkout-product-info">
                            <p className="checkout-product-title">{product.title}</p>
                            <p className="checkout-product-dept">{product.dept} · {product.condition}</p>
                            <p className="checkout-product-seller">Sold by: {product.seller?.name}</p>
                        </div>
                    </div>

                    <div className="checkout-price-breakdown">
                        <div className="checkout-price-row">
                            <span>Item price</span>
                            <span>₹{product.price.toLocaleString('en-IN')}</span>
                        </div>
                        {product.groupBuy?.isUnlocked && (
                            <div className="checkout-price-row checkout-price-row--discount">
                                <span>👥 Group Buy ({product.groupBuy.discount}% off)</span>
                                <span>−₹{(product.price - discountedPrice).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                            </div>
                        )}
                        <div className="checkout-price-row checkout-price-row--total">
                            <span>Total</span>
                            <span>₹{discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        </div>
                    </div>

                    <div className="checkout-secure-note">🔒 Parrot P2P — secure campus transaction</div>
                </div>

                {/* ── Right: Payment Form ─────────────────────────────────── */}
                <div className="checkout-form-wrap">
                    <h2 className="checkout-section-title">Payment Details</h2>
                    <p className="checkout-demo-note">⚠️ Demo mode — no real money is charged</p>

                    <form className="checkout-form" onSubmit={handlePay}>
                        <div className="form-group">
                            <label className="form-label">Cardholder Name</label>
                            <input className="form-input" name="name" placeholder="Full Name" value={card.name} onChange={handleCardChange} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Card Number</label>
                            <input className="form-input checkout-card-input" name="number" inputMode="numeric" placeholder="1234 5678 9012 3456" value={card.number} onChange={handleCardChange} />
                        </div>
                        <div className="checkout-card-row">
                            <div className="form-group">
                                <label className="form-label">Expiry</label>
                                <input className="form-input" name="expiry" inputMode="numeric" placeholder="MM/YY" value={card.expiry} onChange={handleCardChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">CVV</label>
                                <input className="form-input" name="cvv" type="password" inputMode="numeric" placeholder="•••" maxLength={4} value={card.cvv} onChange={handleCardChange} />
                            </div>
                        </div>

                        {error && <div className="alert alert-error">{error}</div>}

                        <button type="submit" className="btn-primary btn-full checkout-pay-btn" disabled={paying || product?.isSold}>
                            {product?.isSold
                                ? '❌ Already Sold'
                                : paying
                                    ? <><span className="btn-spinner" /> Processing…</>
                                    : `💳 Pay ₹${discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
