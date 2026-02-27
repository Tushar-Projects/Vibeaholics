// src/components/products/GroupBuyWidget.jsx
import { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';

const GroupBuyWidget = ({ productId }) => {
    const { user } = useAuth();
    const [groupBuy, setGroupBuy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        axiosInstance.get(`/group-buy/${productId}`)
            .then(({ data }) => setGroupBuy(data))
            .catch(() => setGroupBuy(null))
            .finally(() => setLoading(false));
    }, [productId]);

    const handleJoin = async () => {
        if (!user) return setMessage('Login to join group buy.');
        setJoining(true);
        try {
            const { data } = await axiosInstance.post(`/group-buy/${groupBuy.id}/join`);
            setGroupBuy((prev) => ({ ...prev, members: [...prev.members, { userId: user.id }], isUnlocked: data.isUnlocked }));
            setMessage(data.isUnlocked ? `🎉 Unlocked! ${groupBuy.discount}% off!` : `Joined! ${data.memberCount}/${groupBuy.threshold} members.`);
        } catch (err) {
            setMessage(err.response?.data?.error || 'Could not join.');
        } finally {
            setJoining(false);
        }
    };

    if (loading) return null;
    if (!groupBuy) return null;

    const memberCount = groupBuy.members?.length || 0;
    const progress = Math.min((memberCount / groupBuy.threshold) * 100, 100);

    return (
        <div className="group-buy-widget">
            <h3>Group Buy — {groupBuy.discount}% Off</h3>
            <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <p>{memberCount} / {groupBuy.threshold} members joined</p>
            {groupBuy.isUnlocked ? (
                <p className="unlocked">✅ Discount Unlocked!</p>
            ) : (
                <button onClick={handleJoin} disabled={joining}>
                    {joining ? 'Joining...' : 'Join Group Buy'}
                </button>
            )}
            {message && <p className="gb-message">{message}</p>}
        </div>
    );
};

export default GroupBuyWidget;
