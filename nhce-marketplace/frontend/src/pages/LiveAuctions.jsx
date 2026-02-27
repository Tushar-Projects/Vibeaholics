// src/pages/LiveAuctions.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import AuctionTimer from '../components/auction/AuctionTimer';
import BidHistory from '../components/auction/BidHistory';
import useSocket from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';

const LiveAuctions = () => {
    const { id } = useParams(); // If :id present = single auction room
    const { user } = useAuth();
    const socketRef = useSocket('/auction');

    const [auction, setAuction] = useState(null);
    const [bids, setBids] = useState([]);
    const [bidAmount, setBidAmount] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!id) return;
        axiosInstance.get(`/auctions/${id}`).then(({ data }) => {
            setAuction(data);
            setBids(data.bids || []);
            setLoading(false);
        });
    }, [id]);

    useEffect(() => {
        const socket = socketRef.current;
        if (!socket || !id) return;

        socket.emit('join_auction', { auctionId: id });

        socket.on('bid_update', ({ amount, bidder }) => {
            setAuction((prev) => ({ ...prev, currentBid: amount }));
            setBids((prev) => [{ amount, bidder, createdAt: new Date() }, ...prev]);
        });

        socket.on('auction_ended', ({ winnerId, finalAmount }) => {
            setMessage(winnerId === user?.id ? `🏆 You won at ₹${finalAmount}!` : `Auction ended at ₹${finalAmount}`);
        });

        socket.on('bid_error', ({ message }) => setMessage(message));

        return () => {
            socket.off('bid_update');
            socket.off('auction_ended');
            socket.off('bid_error');
        };
    }, [socketRef, id, user]);

    const handleBid = () => {
        socketRef.current?.emit('place_bid', { auctionId: id, amount: parseFloat(bidAmount), userId: user.id });
        setBidAmount('');
    };

    if (loading) return <p>Loading auction...</p>;
    if (!auction) return <p>Auction not found.</p>;

    return (
        <div className="auction-room">
            <h1>{auction.product?.title}</h1>
            <AuctionTimer endsAt={auction.endsAt} />
            <div className="current-bid">Current Bid: <strong>₹{auction.currentBid}</strong></div>
            {message && <p className="bid-message">{message}</p>}
            {auction.isActive && user && (
                <div className="bid-input">
                    <input
                        type="number"
                        placeholder={`Enter bid > ₹${auction.currentBid}`}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                    />
                    <button onClick={handleBid} disabled={!bidAmount || parseFloat(bidAmount) <= auction.currentBid}>
                        Place Bid
                    </button>
                </div>
            )}
            <BidHistory bids={bids} />
        </div>
    );
};

export default LiveAuctions;
