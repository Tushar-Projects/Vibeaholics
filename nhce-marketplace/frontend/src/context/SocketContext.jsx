// src/context/SocketContext.jsx
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const auctionSocketRef = useRef(null);
    const chatSocketRef = useRef(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const BASE = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

        auctionSocketRef.current = io(`${BASE}/auction`, { autoConnect: false });
        chatSocketRef.current = io(`${BASE}/chat`, { autoConnect: false });

        auctionSocketRef.current.connect();
        chatSocketRef.current.connect();

        auctionSocketRef.current.on('connect', () => setConnected(true));
        auctionSocketRef.current.on('disconnect', () => setConnected(false));

        return () => {
            auctionSocketRef.current?.disconnect();
            chatSocketRef.current?.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ auctionSocket: auctionSocketRef.current, chatSocket: chatSocketRef.current, connected }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocketContext = () => useContext(SocketContext);
