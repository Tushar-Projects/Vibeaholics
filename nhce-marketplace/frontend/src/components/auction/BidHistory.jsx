// src/components/auction/BidHistory.jsx
const BidHistory = ({ bids }) => {
    if (!bids || bids.length === 0) return <p className="no-bids">No bids yet. Be the first!</p>;

    return (
        <div className="bid-history">
            <h3>Bid History</h3>
            <ul>
                {bids.map((bid, i) => (
                    <li key={i} className={i === 0 ? 'leading-bid' : ''}>
                        <span className="bidder">{bid.user?.name || bid.bidder || 'Anonymous'}</span>
                        <span className="amount">₹{bid.amount}</span>
                        <span className="time">{new Date(bid.createdAt).toLocaleTimeString()}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default BidHistory;
