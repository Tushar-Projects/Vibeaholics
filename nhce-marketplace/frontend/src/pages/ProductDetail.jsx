// frontend/src/pages/ProductDetail.jsx
// Phase 3 — Product detail page with split layout

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';
import ChatRoom from '../components/chat/ChatRoom';

const CONDITION_LABELS = { New: '🟢 New', Good: '🟣 Good', Fair: '🟡 Fair' };

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeImg, setActiveImg] = useState(0);

    useEffect(() => {
        setLoading(true);
        axiosInstance.get(`/products/${id}`)
            .then(({ data }) => { setProduct(data); setActiveImg(0); })
            .catch(() => setError('Product not found or unavailable.'))
            .finally(() => setLoading(false));
    }, [id]);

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
    const hasGroupBuy = !!product.groupBuy;
    const isOwner = user?.id === product.sellerId;
    const memberCount = product.groupBuy?.members?.length ?? 0;

    return (
        <div className="detail-page">
            {/* Breadcrumb */}
            <nav className="breadcrumb">
                <Link to={`/feed/${product.dept}`}>{product.dept} Feed</Link>
                <span>›</span>
                <span>{product.title}</span>
            </nav>

            <div className="detail-layout">
                {/* ── LEFT: Image Gallery ──────────────────────────────────────── */}
                <div className="detail-gallery">
                    <div className="detail-gallery__main">
                        {images.length > 0 ? (
                            <img
                                src={images[activeImg]}
                                alt={product.title}
                                className="detail-main-img"
                            />
                        ) : (
                            <div className="detail-no-img">📦 No Image</div>
                        )}
                    </div>

                    {images.length > 1 && (
                        <div className="detail-gallery__thumbs">
                            {images.map((img, i) => (
                                <img
                                    key={i}
                                    src={img}
                                    alt={`thumb-${i}`}
                                    className={`detail-thumb ${activeImg === i ? 'detail-thumb--active' : ''}`}
                                    onClick={() => setActiveImg(i)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* ── RIGHT: Product Info ──────────────────────────────────────── */}
                <div className="detail-info">
                    {/* Tags */}
                    <div className="detail-tags">
                        <span className="dept-tag">{product.dept}</span>
                        <span className="condition-tag">{CONDITION_LABELS[product.condition] || product.condition}</span>
                        {product.isSold && <span className="sold-tag">SOLD</span>}
                    </div>

                    <h1 className="detail-title">{product.title}</h1>
                    <p className="detail-price">₹{product.price.toLocaleString('en-IN')}</p>

                    <p className="detail-description">{product.description}</p>

                    {/* Seller info */}
                    <div className="detail-seller">
                        <div className="seller-avatar">{product.seller?.name?.charAt(0) ?? '?'}</div>
                        <div>
                            <p className="seller-name">{product.seller?.name}</p>
                            <p className="seller-dept">{product.seller?.dept} · Listed {new Date(product.createdAt).toLocaleDateString('en-IN')}</p>
                        </div>
                    </div>

                    <div className="detail-divider" />

                    {/* ── Action Buttons ──────────────────────────────────────────── */}
                    <div className="detail-actions">

                        {/* ── Auction product: show bid info + Join Auction ────────── */}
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
                                {/* Chat for auction items too */}
                                <button
                                    className="btn-outline btn-full"
                                    onClick={() => user ? null : navigate('/login')}
                                    title="Phase 4: Chat room"
                                >
                                    💬 Ask a Question {product._count?.messages > 0 && `(${product._count.messages})`}
                                </button>
                            </>
                        ) : (
                            /* ── Regular product: Buy Now + Group Buy + Chat ─────────── */
                            <>
                                {/* Buy Now (primary) */}
                                {!isOwner && !product.isSold && (
                                    <button
                                        className="btn-primary btn-full"
                                        onClick={() => !user && navigate('/login')}
                                    >
                                        🛒 Buy Now — ₹{product.price.toLocaleString('en-IN')}
                                    </button>
                                )}

                                {product.isSold && (
                                    <div className="alert alert-error">This item has been sold.</div>
                                )}

                                {/* Chat with seller */}
                                <button
                                    className="btn-outline btn-full"
                                    onClick={() => user ? null : navigate('/login')}
                                    title="Phase 4: Chat room"
                                >
                                    💬 Message Seller {product._count?.messages > 0 && `(${product._count.messages})`}
                                </button>

                                {/* Group Buy */}
                                {hasGroupBuy ? (
                                    <div className="group-buy-preview">
                                        <div className="gb-progress-bar">
                                            <div
                                                className="gb-progress-fill"
                                                style={{ width: `${Math.min((memberCount / product.groupBuy.threshold) * 100, 100)}%` }}
                                            />
                                        </div>
                                        <div className="gb-info">
                                            <span>{memberCount}/{product.groupBuy.threshold} members</span>
                                            <span className="gb-discount">{product.groupBuy.discount}% OFF when unlocked</span>
                                        </div>
                                        <button className="btn-group btn-full" title="Phase 5: Join group buy">
                                            👥 {product.groupBuy.isUnlocked ? '✅ Group Buy Unlocked!' : 'Join Group Buy'} <span className="coming-tag">Phase 5</span>
                                        </button>
                                    </div>
                                ) : !isOwner && (
                                    <button className="btn-outline btn-full" title="Phase 5: Start group buy">
                                        👥 Start Group Buy <span className="coming-tag">Phase 5</span>
                                    </button>
                                )}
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
                                >
                                    🗑 Delete
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Stats */}
                    <div className="detail-stats">
                        <span>👁 {product.viewCount} views</span>
                        <span>⭐ {product.reviews?.length ?? 0} reviews</span>
                        <span>🔥 Trend score {Math.round(product.trendScore)}</span>
                    </div>
                </div>
            </div>

            {/* ── Reviews Section ──────────────────────────────────────────────── */}
            {product.reviews?.length > 0 && (
                <section className="reviews-section">
                    <h2>Reviews</h2>
                    <div className="reviews-list">
                        {product.reviews.map((r) => (
                            <div key={r.id} className="review-card">
                                <div className="review-header">
                                    <span className="review-author">{r.user.name}</span>
                                    <span className="review-dept">{r.user.dept}</span>
                                    <span className="review-rating">{'⭐'.repeat(r.rating)}</span>
                                </div>
                                <p className="review-comment">{r.comment}</p>
                                <p className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── Live Chat Room ────────────────────────────────────────────── */}
            <div className="detail-chat-section">
                <ChatRoom productId={id} />
            </div>
        </div>
    );
};

export default ProductDetail;

