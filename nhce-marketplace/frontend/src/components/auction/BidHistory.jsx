// frontend/src/components/auction/BidHistory.jsx
// Phase 4 — Live bid history with Socket.io + bid input

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useSocket from '../../hooks/useSocket';

const BidHistory = ({ auctionId, initialBids = [], currentBid, isActive, endsAt }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { auctionSocket, isAuctionConnected } = useSocket();

    const [bids, setBids] = useState(initialBids);
    const [liveBid, setLiveBid] = useState(currentBid);
    const [input, setInput] = useState('');
    const [bidError, setBidError] = useState('');
    const [placing, setPlacing] = useState(false);
    const listRef = useRef(null);

    // Auto-scroll to newest bid
    const scrollToBottom = () => {
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    };

    useEffect(() => {
        if (!auctionSocket) return;

        // Join room
        auctionSocket.emit('join_auction', { auctionId });

        // Listen for bid updates
        const onBidUpdate = ({ amount, bidder }) => {
            setLiveBid(amount);
            setBids((prev) => [{ id: Date.now(), user: { id: bidder, name: 'Anonymous' }, amount, createdAt: new Date().toISOString() }, ...prev]);
            setTimeout(scrollToBottom, 50);
        };

        auctionSocket.on('bid_update', onBidUpdate);
        // Override with richer data from server if it returns user details
        auctionSocket.on('new_bid', (bid) => {
            setLiveBid(bid.amount);
            setBids((prev) => [bid, ...prev]);
            setTimeout(scrollToBottom, 50);
        });

        return () => {
            auctionSocket.off('bid_update', onBidUpdate);
            auctionSocket.off('new_bid');
        };
    }, [auctionSocket, auctionId]);

    const handlePlaceBid = () => {
        setBidError('');
        if (!user) return navigate('/login');
        const amount = parseFloat(input);
        if (isNaN(amount) || amount <= liveBid) {
            return setBidError(`Bid must be higher than the current bid of ₹${liveBid.toLocaleString('en-IN')}`);
        }
        setPlacing(true);
        auctionSocket.emit('place_bid', { auctionId, amount, userId: user.id });
        // Listen once for success/error
        auctionSocket.once('bid_error', (err) => {
            setBidError(err.message);
            setPlacing(false);
        });
        auctionSocket.once('bid_update', () => {
            setPlacing(false);
            setInput('');
        });
    };

    const auctionEnded = !isActive || new Date(endsAt) < new Date();

    return (
        <div className="bid-panel">
            {/* Current Bid Header */}
            <div className="bid-panel__header">
                <div>
                    <p className="bid-panel__label">Current bid</p>
                    <p className="bid-panel__current">₹{liveBid.toLocaleString('en-IN')}</p>
                </div>
                <div className="connection-dot-wrap">
                    <span className={`connection-dot ${isAuctionConnected ? 'connection-dot--on' : 'connection-dot--off'}`} />
                    <span className="connection-label">{isAuctionConnected ? 'Live' : 'Connecting…'}</span>
                </div>
            </div>

            {/* Place Bid */}
            {!auctionEnded && (
                <div className="bid-input-row">
                    <div className="bid-input-wrap">
                        <span className="bid-currency">₹</span>
                        <input
                            type="number"
                            className="bid-input"
                            placeholder={`${liveBid + 1} or more`}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handlePlaceBid()}
                            min={liveBid + 1}
                        />
                    </div>
                    <button
                        className="btn-primary"
                        onClick={handlePlaceBid}
                        disabled={placing || !isAuctionConnected}
                    >
                        {placing ? <span className="btn-spinner" /> : '🔨 Bid'}
                    </button>
                </div>
            )}

            {bidError && <div className="alert alert-error" style={{ marginTop: 8 }}>{bidError}</div>}

            {auctionEnded && (
                <div className="alert alert-error" style={{ marginTop: 8 }}>⏱ This auction has ended.</div>
            )}

            {/* Bid History List */}
            <div className="bid-history" ref={listRef}>
                <p className="bid-history__title">Bid History ({bids.length})</p>
                {bids.length === 0 ? (
                    <p className="bid-history__empty">No bids yet — be the first!</p>
                ) : (
                    bids.map((b, i) => (
                        <div key={b.id || i} className={`bid-row ${i === 0 ? 'bid-row--top' : ''}`}>
                            <div className="bid-row__avatar">
                                {(b.user?.name || 'A').charAt(0).toUpperCase()}
                            </div>
                            <div className="bid-row__info">
                                <span className="bid-row__name">{b.user?.name || 'Bidder'}</span>
                                <span className="bid-row__dept">{b.user?.dept || ''}</span>
                            </div>
                            <div className="bid-row__right">
                                <span className="bid-row__amount">₹{b.amount.toLocaleString('en-IN')}</span>
                                <span className="bid-row__time">{new Date(b.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default BidHistory;
