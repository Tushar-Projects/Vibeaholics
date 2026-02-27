// frontend/src/pages/AuctionDetail.jsx
// Phase 4 — Single auction page with live timer + bid panel

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import AuctionTimer from '../components/auction/AuctionTimer';
import BidHistory from '../components/auction/BidHistory';

const AuctionDetail = () => {
    const { id } = useParams();
    const [auction, setAuction] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        axiosInstance.get(`/auctions/${id}`)
            .then(({ data }) => setAuction(data))
            .catch(() => setError('Auction not found or unavailable.'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return (
        <div className="detail-page">
            <div className="detail-skeleton">
                <div className="skeleton detail-skeleton__img" />
                <div className="detail-skeleton__info">
                    {[240, 120, 80, 300].map((w, i) => (
                        <div key={i} className="skeleton" style={{ height: 20, width: w, marginBottom: 14 }} />
                    ))}
                </div>
            </div>
        </div>
    );

    if (error) return (
        <div className="detail-page">
            <div className="alert alert-error" style={{ maxWidth: 500, margin: '40px auto' }}>{error}</div>
        </div>
    );

    if (!auction) return null;

    const { product, bids, currentBid, isActive, endsAt, _count } = auction;
    const image = product.images?.[0];

    return (
        <div className="detail-page">
            {/* Breadcrumb */}
            <nav className="breadcrumb">
                <Link to="/auctions">Live Auctions</Link>
                <span>›</span>
                <Link to={`/products/${product.id}`}>{product.title}</Link>
            </nav>

            <div className="detail-layout">
                {/* ── LEFT: Image + Product Info ────────────────────────────────── */}
                <div className="detail-gallery">
                    <div className="detail-gallery__main">
                        {image ? (
                            <img src={image} alt={product.title} className="detail-main-img" />
                        ) : (
                            <div className="detail-no-img">📦 No Image</div>
                        )}
                    </div>

                    <div className="auction-product-meta">
                        <span className="dept-tag">{product.dept}</span>
                        <h1 className="detail-title" style={{ fontSize: '1.3rem', marginTop: 8 }}>{product.title}</h1>
                        <p className="detail-description" style={{ marginTop: 8 }}>{product.description}</p>

                        <div className="detail-seller" style={{ marginTop: 16 }}>
                            <div className="seller-avatar">{product.seller?.name?.charAt(0) ?? '?'}</div>
                            <div>
                                <p className="seller-name">{product.seller?.name}</p>
                                <p className="seller-dept">{product.seller?.dept} · Seller</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── RIGHT: Timer + Bid Panel ──────────────────────────────────── */}
                <div className="detail-info">
                    {/* Live badge */}
                    {isActive && new Date(endsAt) > new Date() ? (
                        <div className="auction-live-header">
                            <span className="live-dot" />
                            <span>Live Auction · {_count.bids} bids placed</span>
                        </div>
                    ) : (
                        <div className="alert alert-error" style={{ marginBottom: 16 }}>This auction has ended.</div>
                    )}

                    {/* Countdown timer */}
                    <AuctionTimer endsAt={endsAt} compact={false} />

                    <div className="detail-divider" style={{ margin: '20px 0' }} />

                    {/* Bid panel with live socket */}
                    <BidHistory
                        auctionId={id}
                        initialBids={bids}
                        currentBid={currentBid}
                        isActive={isActive}
                        endsAt={endsAt}
                    />
                </div>
            </div>
        </div>
    );
};

export default AuctionDetail;
