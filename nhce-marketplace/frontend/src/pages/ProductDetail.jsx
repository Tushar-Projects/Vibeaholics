// frontend/src/pages/ProductDetail.jsx
// Phase 3+5 — Product detail page: gallery, actions, group buy, chat, reviews

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';
import ChatRoom from '../components/chat/ChatRoom';
import GroupBuyWidget from '../components/products/GroupBuyWidget';

const CONDITION_LABELS = { New: '🟢 New', Good: '🟣 Good', Fair: '🟡 Fair' };
const STARS = [1, 2, 3, 4, 5];

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeImg, setActiveImg] = useState(0);

    // ── Review form state ───────────────────────────────────────────────────────
    const [hoveredStar, setHoveredStar] = useState(0);
    const [selectedStar, setSelectedStar] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewError, setReviewError] = useState('');
    const [reviewSaving, setReviewSaving] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [avgRating, setAvgRating] = useState(0);

    useEffect(() => {
        setLoading(true);
        axiosInstance.get(`/products/${id}`)
            .then(({ data }) => {
                setProduct(data);
                setActiveImg(0);
                setReviews(data.reviews || []);
                if (data.reviews?.length) {
                    const avg = data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length;
                    setAvgRating(parseFloat(avg.toFixed(1)));
                }
            })
            .catch(() => setError('Product not found or unavailable.'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setReviewError('');
        if (!selectedStar) return setReviewError('Please choose a star rating.');
        if (!user) return navigate('/login');
        setReviewSaving(true);
        try {
            const { data } = await axiosInstance.post(`/reviews/${id}`, {
                rating: selectedStar,
                comment: reviewComment.trim(),
            });
            setReviews((prev) => [data, ...prev]);
            setSelectedStar(0);
            setReviewComment('');
            // Recalculate average
            const all = [data, ...reviews];
            setAvgRating(parseFloat((all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(1)));
        } catch (err) {
            setReviewError(err.response?.data?.error || 'Could not submit review.');
        } finally {
            setReviewSaving(false);
        }
    };

    // ── Loading skeleton ────────────────────────────────────────────────────────
    if (loading) return (
        <div className="detail-page">
            <div className="detail-skeleton">
                <div className="skeleton detail-skeleton__img" />
                <div className="detail-skeleton__info">
                    {[200, 120, 80, 250, 180].map((w, i) => (
                        <div key={i} className="skeleton" style={{ height: 18, width: w, marginBottom: 12 }} />
                    ))}
                </div>
            </div>
        </div>
    );

    if (error) return (
        <div className="detail-page">
            <div className="alert alert-error" style={{ margin: '40px auto', maxWidth: 500 }}>{error}</div>
        </div>
    );
    if (!product) return null;

    const images = product.images?.length > 0 ? product.images : [];
    const hasAuction = product.auction?.isActive;
    const isOwner = user?.id === product.sellerId;
    const alreadyReviewed = reviews.some((r) => r.userId === user?.id || r.user?.id === user?.id);

    return (
        <div className="detail-page">
            {/* Breadcrumb */}
            <nav className="breadcrumb">
                <Link to={`/feed/${product.dept}`}>{product.dept} Feed</Link>
                <span>›</span>
                <span>{product.title}</span>
            </nav>

            <div className="detail-layout">
                {/* ── LEFT: Image Gallery ───────────────────────────────────── */}
                <div className="detail-gallery">
                    <div className="detail-gallery__main">
                        {images.length > 0 ? (
                            <img src={images[activeImg]} alt={product.title} className="detail-main-img" />
                        ) : (
                            <div className="detail-no-img">📦 No Image</div>
                        )}
                    </div>
                    {images.length > 1 && (
                        <div className="detail-gallery__thumbs">
                            {images.map((img, i) => (
                                <img
                                    key={i} src={img} alt={`thumb-${i}`}
                                    className={`detail-thumb ${activeImg === i ? 'detail-thumb--active' : ''}`}
                                    onClick={() => setActiveImg(i)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* ── RIGHT: Product Info ───────────────────────────────────── */}
                <div className="detail-info">
                    {/* Tags */}
                    <div className="detail-tags">
                        <span className="dept-tag">{product.dept}</span>
                        <span className="condition-tag">{CONDITION_LABELS[product.condition] || product.condition}</span>
                        {product.isSold && <span className="sold-tag">SOLD</span>}
                    </div>

                    <h1 className="detail-title">{product.title}</h1>

                    {/* Avg Rating */}
                    {avgRating > 0 && (
                        <div className="detail-rating">
                            {'★'.repeat(Math.round(avgRating))}{'☆'.repeat(5 - Math.round(avgRating))}
                            <span className="detail-rating__score">{avgRating}</span>
                            <span className="detail-rating__count">({reviews.length})</span>
                        </div>
                    )}

                    <p className="detail-price">₹{product.price.toLocaleString('en-IN')}</p>
                    <p className="detail-description">{product.description}</p>

                    {/* Seller info */}
                    <div className="detail-seller">
                        <div className="seller-avatar">{product.seller?.name?.charAt(0) ?? '?'}</div>
                        <div>
                            <p className="seller-name">{product.seller?.name}</p>
                            <p className="seller-dept">
                                {product.seller?.dept} · Listed {new Date(product.createdAt).toLocaleDateString('en-IN')}
                                {product.seller?.trustScore > 0 && (
                                    <span className="seller-trust"> · ⭐ {product.seller.trustScore?.toFixed(1)} trust</span>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="detail-divider" />

                    {/* ── Action Buttons ────────────────────────────────────── */}
                    <div className="detail-actions">
                        {hasAuction ? (
                            <>
                                <div className="auction-summary">
                                    <div className="auction-summary__row">
                                        <span className="auction-summary__label">Current bid</span>
                                        <span className="auction-summary__bid">₹{product.auction.currentBid.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="auction-summary__row">
                                        <span className="auction-summary__label">Ends</span>
                                        <span className="auction-summary__ends">
                                            {new Date(product.auction.endsAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                                <Link to={`/auctions/${product.auction.id}`} className="btn-auction btn-full">
                                    🔨 Join Live Auction
                                </Link>
                                <button className="btn-outline btn-full" onClick={() => user ? null : navigate('/login')}>
                                    💬 Ask a Question {product._count?.messages > 0 && `(${product._count.messages})`}
                                </button>
                            </>
                        ) : (
                            <>
                                {!isOwner && !product.isSold && (
                                    <button
                                        className="btn-primary btn-full"
                                        onClick={() => user ? navigate(`/checkout/${product.id}`) : navigate('/login')}
                                    >
                                        🛒 Buy Now — ₹{product.price.toLocaleString('en-IN')}
                                    </button>
                                )}
                                {product.isSold && <div className="alert alert-error">This item has been sold.</div>}
                                <button className="btn-outline btn-full" onClick={() => user ? null : navigate('/login')}>
                                    💬 Message Seller {product._count?.messages > 0 && `(${product._count.messages})`}
                                </button>
                            </>
                        )}

                        {/* Owner actions */}
                        {isOwner && (
                            <div className="owner-actions">
                                <span className="owner-badge">📦 Your listing</span>
                                <button
                                    className="btn-danger btn-sm"
                                    onClick={async () => {
                                        if (!confirm('Delete this listing?')) return;
                                        await axiosInstance.delete(`/products/${id}`);
                                        navigate(`/feed/${product.dept}`);
                                    }}
                                >🗑 Delete</button>
                            </div>
                        )}
                    </div>

                    {/* Stats */}
                    <div className="detail-stats">
                        <span>👁 {product.viewCount} views</span>
                        <span>⭐ {reviews.length} reviews</span>
                        <span>🔥 Trend {Math.round(product.trendScore)}</span>
                    </div>
                </div>
            </div>

            {/* ── Group Buy Widget ──────────────────────────────────────────── */}
            {!hasAuction && (
                <div className="detail-section">
                    <GroupBuyWidget
                        productId={id}
                        groupBuy={product.groupBuy}
                        isOwner={isOwner}
                    />
                </div>
            )}

            {/* ── Reviews Section ───────────────────────────────────────────── */}
            <div className="detail-section">
                <h2 className="section-title">⭐ Reviews & Trust</h2>

                {/* Review Form */}
                {user && !isOwner && !alreadyReviewed && (
                    <form className="review-form" onSubmit={handleSubmitReview}>
                        <p className="review-form__label">Leave a review</p>
                        <div className="star-picker">
                            {STARS.map((n) => (
                                <button
                                    key={n}
                                    type="button"
                                    className={`star-btn ${n <= (hoveredStar || selectedStar) ? 'star-btn--active' : ''}`}
                                    onMouseEnter={() => setHoveredStar(n)}
                                    onMouseLeave={() => setHoveredStar(0)}
                                    onClick={() => setSelectedStar(n)}
                                    aria-label={`${n} star`}
                                >★</button>
                            ))}
                            {selectedStar > 0 && <span className="star-label">{selectedStar}/5</span>}
                        </div>
                        <textarea
                            className="review-textarea"
                            rows={3}
                            placeholder="Share your experience with this product or seller… (optional)"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            maxLength={500}
                        />
                        {reviewError && <div className="alert alert-error">{reviewError}</div>}
                        <button type="submit" className="btn-primary" disabled={reviewSaving || !selectedStar}>
                            {reviewSaving ? <span className="btn-spinner" /> : 'Submit Review'}
                        </button>
                    </form>
                )}

                {alreadyReviewed && (
                    <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ You've reviewed this product.</div>
                )}

                {!user && (
                    <p className="reviews-login-prompt">
                        <button className="link-btn" onClick={() => navigate('/login')}>Log in</button> to leave a review.
                    </p>
                )}

                {/* Reviews List */}
                {reviews.length === 0 ? (
                    <p className="reviews-empty">No reviews yet — be the first!</p>
                ) : (
                    <div className="reviews-list">
                        {reviews.map((r) => (
                            <div key={r.id} className="review-card">
                                <div className="review-header">
                                    <div className="review-author-wrap">
                                        <span className="review-avatar">{(r.user?.name || 'A').charAt(0)}</span>
                                        <div>
                                            <span className="review-author">{r.user?.name || 'Anonymous'}</span>
                                            <span className="review-dept"> · {r.user?.dept}</span>
                                            {r.user?.isVerified && (
                                                <span className="verified-badge" title="Verified NHCE Student">
                                                    ✅ Verified Student
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <span className="review-rating">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                                </div>
                                {r.comment && <p className="review-comment">{r.comment}</p>}
                                <p className="review-date">
                                    {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Live Chat Room ────────────────────────────────────────────── */}
            <div className="detail-chat-section">
                <ChatRoom productId={id} />
            </div>
        </div>
    );
};

export default ProductDetail;
