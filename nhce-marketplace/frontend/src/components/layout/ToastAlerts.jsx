// src/components/layout/ToastAlerts.jsx
import { useEffect, useState } from 'react';
import { useSocketContext } from '../../context/SocketContext';

const ToastAlerts = () => {
    const [toasts, setToasts] = useState([]);
    const { auctionSocket } = useSocketContext();

    const addToast = (message, type = 'info') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    };

    useEffect(() => {
        if (!auctionSocket) return;

        auctionSocket.on('auction_ended', ({ finalAmount }) => {
            addToast(`Auction ended at ₹${finalAmount}!`, 'info');
        });

        return () => auctionSocket.off('auction_ended');
    }, [auctionSocket]);

    return (
        <div className="toast-container">
            {toasts.map((t) => (
                <div key={t.id} className={`toast toast-${t.type}`}>
                    {t.message}
                </div>
            ))}
        </div>
    );
};

export default ToastAlerts;
