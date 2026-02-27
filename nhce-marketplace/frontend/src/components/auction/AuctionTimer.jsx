// src/components/auction/AuctionTimer.jsx
import { useEffect, useState } from 'react';

const AuctionTimer = ({ endsAt }) => {
    const [secondsLeft, setSecondsLeft] = useState(0);

    useEffect(() => {
        const calc = () => Math.max(0, Math.floor((new Date(endsAt) - Date.now()) / 1000));
        setSecondsLeft(calc());
        const interval = setInterval(() => {
            const s = calc();
            setSecondsLeft(s);
            if (s <= 0) clearInterval(interval);
        }, 1000);
        return () => clearInterval(interval);
    }, [endsAt]);

    const h = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
    const m = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
    const s = String(secondsLeft % 60).padStart(2, '0');

    return (
        <div className={`auction-timer ${secondsLeft < 60 ? 'urgent' : ''}`}>
            {secondsLeft > 0 ? `${h}:${m}:${s}` : '⏰ Auction Ended'}
        </div>
    );
};

export default AuctionTimer;
