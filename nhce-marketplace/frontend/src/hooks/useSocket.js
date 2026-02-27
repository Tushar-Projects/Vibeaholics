// src/hooks/useSocket.js
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

/**
 * Creates and manages a Socket.io connection to a specific namespace.
 * Handles auto-reconnect and cleanup.
 *
 * @param {string} namespace  e.g. '/auction' or '/chat'
 * @returns {Object} socket instance ref (.current)
 */
const useSocket = (namespace) => {
    const socketRef = useRef(null);

    useEffect(() => {
        const BASE = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

        socketRef.current = io(`${BASE}${namespace}`, {
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        socketRef.current.on('connect', () => {
            console.log(`[Socket] Connected to ${namespace}`);
        });

        socketRef.current.on('connect_error', (err) => {
            console.error(`[Socket] Connection error (${namespace}):`, err.message);
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [namespace]);

    return socketRef;
};

export default useSocket;
