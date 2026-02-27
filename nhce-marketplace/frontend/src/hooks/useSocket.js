// frontend/src/hooks/useSocket.js
// Phase 4 (fix) — Named export hook: consumes SocketContext + tracks connection status

import { useState, useEffect, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';

/**
 * Returns:
 *   auctionSocket       — Socket.io socket for /auction namespace
 *   chatSocket          — Socket.io socket for /chat namespace
 *   isAuctionConnected  — live boolean
 *   isChatConnected     — live boolean
 */
export const useSocket = () => {
    const ctx = useContext(SocketContext);
    if (!ctx) throw new Error('useSocket must be used within <SocketProvider>');

    const { auctionSocket, chatSocket } = ctx;
    const [isAuctionConnected, setIsAuctionConnected] = useState(false);
    const [isChatConnected, setIsChatConnected] = useState(false);

    useEffect(() => {
        if (!auctionSocket) { setIsAuctionConnected(false); return; }
        const on = () => setIsAuctionConnected(true);
        const off = () => setIsAuctionConnected(false);
        auctionSocket.on('connect', on);
        auctionSocket.on('disconnect', off);
        setIsAuctionConnected(auctionSocket.connected);
        return () => { auctionSocket.off('connect', on); auctionSocket.off('disconnect', off); };
    }, [auctionSocket]);

    useEffect(() => {
        if (!chatSocket) { setIsChatConnected(false); return; }
        const on = () => setIsChatConnected(true);
        const off = () => setIsChatConnected(false);
        chatSocket.on('connect', on);
        chatSocket.on('disconnect', off);
        setIsChatConnected(chatSocket.connected);
        return () => { chatSocket.off('connect', on); chatSocket.off('disconnect', off); };
    }, [chatSocket]);

    return { auctionSocket, chatSocket, isAuctionConnected, isChatConnected };
};

// Default export alias so both import styles work:
// import useSocket from '...'  ✓
// import { useSocket } from '...'  ✓
export default useSocket;
