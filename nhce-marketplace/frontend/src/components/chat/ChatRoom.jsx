// src/components/chat/ChatRoom.jsx
import { useEffect, useRef, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import useSocket from '../../hooks/useSocket';

const ChatRoom = ({ productId }) => {
    const { user } = useAuth();
    const socketRef = useSocket('/chat');
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const bottomRef = useRef(null);

    // Load history on mount
    useEffect(() => {
        axiosInstance.get(`/chat/${productId}`)
            .then(({ data }) => setMessages(data))
            .catch(console.error);
    }, [productId]);

    // Join room and listen for messages
    useEffect(() => {
        const socket = socketRef.current;
        if (!socket) return;

        socket.emit('join_room', { productId });

        socket.on('new_message', (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.emit('leave_room', { productId });
            socket.off('new_message');
        };
    }, [socketRef, productId]);

    // Auto-scroll to latest message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!text.trim()) return;
        socketRef.current?.emit('send_message', { productId, message: text, userId: user.id });
        setText('');
    };

    return (
        <div className="chat-room">
            <h3>Product Chat</h3>
            <div className="chat-messages">
                {messages.map((m, i) => (
                    <div key={i} className={`message ${m.sender?.id === user?.id ? 'own' : ''}`}>
                        <span className="sender">{m.sender?.name || m.user?.name}</span>
                        <span className="text">{m.text || m.message}</span>
                        <span className="time">{new Date(m.createdAt || m.timestamp).toLocaleTimeString()}</span>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>
            <div className="chat-input">
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                />
                <button onClick={handleSend}>Send</button>
            </div>
        </div>
    );
};

export default ChatRoom;
