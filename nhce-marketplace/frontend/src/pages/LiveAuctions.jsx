// frontend/src/pages/LiveAuctions.jsx
// Phase 4 — All active auctions grid page

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import AuctionTimer from '../components/auction/AuctionTimer';

const LiveAuctions = () => {
    const [auctions, setAuctions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        axiosInstance.get('/auctions')
            .then(({ data }) => setAuctions(data))
            .catch(() => setError('Failed to load auctions. Is the backend running?'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="auctions-page">
            <div className="auctions-header">
                <h1 className="auctions-title">🔨 Live <span className="brand-accent">Auctions</span></h1>
                <p className="auctions-subtitle">Real-time bidding — place your bid before the timer runs out.</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {loading ? (
                <div className="auction-grid">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="auction-card skeleton-card">
                            <div className="skeleton" style={{ height: 200 }} />
                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <div className="skeleton" style={{ height: 14, width: '60%' }} />
                                <div className="skeleton" style={{ height: 20, width: '40%' }} />
                                <div className="skeleton" style={{ height: 12, width: '80%' }} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : auctions.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-state__icon">🔨</span>
                    <h2>No live auctions right now</h2>
                    <p>Check back soon — new auctions go live every day.</p>
                </div>
            ) : (
                <div className="auction-grid">
                    {auctions.map((a) => (
                        <Link to={`/auctions/${a.id}`} key={a.id} className="auction-card">
                            {/* Product image */}
                            <div className="auction-card__img-wrap">
                                {a.product.images?.[0] ? (
                                    <img src={a.product.images[0]} alt={a.product.title} className="auction-card__img" />
                                ) : (
                                    <div className="auction-card__no-img">📦</div>
                                )}
                                <div className="auction-live-badge">
                                    <span className="live-dot" />
                                    LIVE
                                </div>
                            </div>

                            <div className="auction-card__body">
                                <span className="dept-tag">{a.product.dept}</span>
                                <h3 className="auction-card__title">{a.product.title}</h3>

                                <div className="auction-card__bids">
                                    <div className="auction-bid-info">
                                        <span className="bid-label">Current bid</span>
                                        <span className="bid-amount">₹{a.currentBid.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="auction-bid-info">
                                        <span className="bid-label">Total bids</span>
                                        <span className="bid-count">{a._count.bids}</span>
                                    </div>
                                </div>

                                <AuctionTimer endsAt={a.endsAt} compact />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LiveAuctions;
