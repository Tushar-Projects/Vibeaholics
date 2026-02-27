// frontend/src/context/SocketContext.jsx
// Phase 4 (fix) — Standard React context pattern: raw context + provider only, no hook logic

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

// ── 1. Raw context export (consumed by useSocket hook) ─────────────────────────
export const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// ── 2. Provider ────────────────────────────────────────────────────────────────
export const SocketProvider = ({ children }) => {
    const { token } = useAuth();
    const [auctionSocket, setAuctionSocket] = useState(null);
    const [chatSocket, setChatSocket] = useState(null);

    useEffect(() => {
        if (!token) {
            // User logged out — clean up sockets
            setAuctionSocket((prev) => { prev?.disconnect(); return null; });
            setChatSocket((prev) => { prev?.disconnect(); return null; });
            return;
        }

        const opts = {
            auth: { token },
            transports: ['websocket'],
            reconnectionAttempts: 5,
        };

        const auction = io(`${SOCKET_URL}/auction`, opts);
        const chat = io(`${SOCKET_URL}/chat`, opts);

        setAuctionSocket(auction);
        setChatSocket(chat);

        return () => {
            auction.disconnect();
            chat.disconnect();
        };
        // Re-run only when token changes (login / logout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    return (
        <SocketContext.Provider value={{ auctionSocket, chatSocket }}>
            {children}
        </SocketContext.Provider>
    );
};

// ── 3. Convenience hook (for files that import directly from the context file) ─
export const useSocketContext = () => {
    const ctx = useContext(SocketContext);
    if (!ctx) throw new Error('useSocketContext must be used within <SocketProvider>');
    return ctx;
};
