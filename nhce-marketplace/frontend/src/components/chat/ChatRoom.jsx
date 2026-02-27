// frontend/src/components/chat/ChatRoom.jsx
// Phase 4 — Real-time product chat room via Socket.io /chat namespace

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useSocket from '../../hooks/useSocket';
import axiosInstance from '../../api/axiosInstance';

const ChatRoom = ({ productId }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { chatSocket, isChatConnected } = useSocket();

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loadingHistory, setLoadingHistory] = useState(true);
    const bottomRef = useRef(null);

    // Scroll to latest message
    const scrollToBottom = () => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Fetch existing messages from REST on mount
    useEffect(() => {
        const url = `/chat/${productId}?limit=50`;
        axiosInstance.get(url)
            .then(({ data }) => setMessages(data.messages || []))
            .catch(() => { }) // Non-critical; socket will fill real-time
            .finally(() => {
                setLoadingHistory(false);
                setTimeout(scrollToBottom, 80);
            });
    }, [productId]);

    // Socket: join room + listen for new messages
    useEffect(() => {
        if (!chatSocket) return;

        chatSocket.emit('join_room', { productId });

        const onNewMessage = (msg) => {
            setMessages((prev) => [...prev, msg]);
            setTimeout(scrollToBottom, 50);
        };

        chatSocket.on('new_message', onNewMessage);

        return () => {
            chatSocket.emit('leave_room', { productId });
            chatSocket.off('new_message', onNewMessage);
        };
    }, [chatSocket, productId]);

    const handleSend = () => {
        const text = input.trim();
        if (!text) return;
        if (!user) return navigate('/login');
        if (!chatSocket || !isChatConnected) return;

        chatSocket.emit('send_message', { productId, message: text, userId: user.id });
        setInput('');
    };

    return (
        <div className="chat-room">
            {/* Header */}
            <div className="chat-room__header">
                <span className="chat-room__title">💬 Product Chat</span>
                <div className="connection-dot-wrap">
                    <span className={`connection-dot ${isChatConnected ? 'connection-dot--on' : 'connection-dot--off'}`} />
                    <span className="connection-label">{isChatConnected ? 'Live' : 'Connecting…'}</span>
                </div>
            </div>

            {/* Messages */}
            <div className="chat-room__messages">
                {loadingHistory ? (
                    <div className="chat-room__loading">Loading messages…</div>
                ) : messages.length === 0 ? (
                    <div className="chat-room__empty">Be the first to ask about this listing!</div>
                ) : (
                    messages.map((m, i) => {
                        const isMe = m.sender?.id === user?.id || m.userId === user?.id;
                        const name = m.sender?.name || m.user?.name || 'Unknown';
                        const text = m.message || m.text;
                        const time = m.timestamp || m.createdAt;
                        return (
                            <div key={m.id || i} className={`chat-msg ${isMe ? 'chat-msg--me' : 'chat-msg--other'}`}>
                                {!isMe && <span className="chat-msg__sender">{name}</span>}
                                <div className="chat-msg__bubble">{text}</div>
                                <span className="chat-msg__time">
                                    {new Date(time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        );
                    })
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="chat-room__footer">
                {!user ? (
                    <button className="btn-outline btn-full" onClick={() => navigate('/login')}>
                        Login to join the chat
                    </button>
                ) : (
                    <div className="chat-input-row">
                        <input
                            className="chat-input"
                            placeholder="Type a message…"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            disabled={!isChatConnected}
                        />
                        <button
                            className="btn-primary chat-send-btn"
                            onClick={handleSend}
                            disabled={!isChatConnected || !input.trim()}
                        >
                            Send
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatRoom;
