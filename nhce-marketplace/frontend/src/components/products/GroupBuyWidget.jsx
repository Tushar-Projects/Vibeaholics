// frontend/src/components/products/GroupBuyWidget.jsx
// Phase 5+6 — Group buy progress bar + 3 distinct join states

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';

/**
 * Props:
 *   productId    — string  (required)
 *   groupBuy     — object | null  (current groupBuy from product API, includes relations)
 *   isOwner      — bool
 */
const GroupBuyWidget = ({ productId, groupBuy: initialGroupBuy, isOwner }) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [groupBuy, setGroupBuy] = useState(initialGroupBuy);
    const [memberCount, setMemberCount] = useState(initialGroupBuy?.members?.length ?? 0);
    const [joining, setJoining] = useState(false);

    // Check if the current logged-in user is already in the members array
    const initiallyJoined = initialGroupBuy?.members?.some((m) => m.userId === user?.id) || false;
    const [joined, setJoined] = useState(initiallyJoined);

    const [error, setError] = useState('');
    const [justUnlocked, setJustUnlocked] = useState(false);

    const threshold = groupBuy?.threshold ?? 5;
    const discount = groupBuy?.discount ?? 15;

    // Use groupBuy.isUnlocked from DB state
    const isUnlocked = groupBuy?.isUnlocked || justUnlocked;

    const pct = Math.min(100, Math.round((memberCount / threshold) * 100));

    const handleJoin = async () => {
        if (!user) return navigate('/login');
        setError('');
        setJoining(true);
        try {
            const { data } = await axiosInstance.post(`/products/${productId}/groupbuy`);
            setGroupBuy(data.groupBuy);
            setMemberCount(data.memberCount);
            setJoined(true);
            if (data.justUnlocked) setJustUnlocked(true);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to join group buy. Try again.');
        } finally {
            setJoining(false);
        }
    };

    return (
        <div className={`gb-widget ${isUnlocked ? 'gb-widget--unlocked' : ''}`}>
            {/* Header */}
            <div className="gb-widget__header">
                <span className="gb-widget__icon">👥</span>
                <div>
                    <p className="gb-widget__title">
                        {isUnlocked ? '🎉 Group Buy Unlocked!' : 'Group Buy'}
                    </p>
                    <p className="gb-widget__subtitle">
                        {isUnlocked
                            ? `${discount}% discount activated for all members`
                            : `Get ${discount}% off when ${threshold} students buy together`}
                    </p>
                </div>
            </div>

            {/* Progress bar */}
            <div className="gb-widget__progress-wrap">
                <div className="gb-widget__progress-bar">
                    <div
                        className={`gb-widget__progress-fill ${pct >= 100 ? 'gb-widget__progress-fill--full' : ''}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <p className="gb-widget__progress-label">
                    {memberCount} / {threshold} students joined
                    {pct < 100 && <span className="gb-widget__need"> — need {threshold - memberCount} more</span>}
                </p>
            </div>

            {/* CTA Buttons - 3 Distinct States */}
            {!isOwner && (
                <>
                    {/* State 1: Target Met (Unlocked) */}
                    {isUnlocked ? (
                        <div className="gb-widget__unlocked-badge">
                            ✅ Target Met — {discount}% Discount Active!
                        </div>
                    ) : joined ? (
                        <>
                            {/* State 2: Target Not Met, Current User HAS Joined */}
                            <button className="btn-group btn-full" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                                ⏳ You joined! Waiting for others...
                            </button>
                        </>
                    ) : (
                        <>
                            {/* State 3: Target Not Met, Current User HAS NOT Joined */}
                            <button
                                className="btn-group btn-full"
                                onClick={handleJoin}
                                disabled={joining}
                            >
                                {joining ? <span className="btn-spinner" /> : `👥 Join Group Buy — Get ${discount}% Off`}
                            </button>
                        </>
                    )}
                </>
            )}

            {error && <div className="alert alert-error" style={{ marginTop: 8 }}>{error}</div>}

            {justUnlocked && (
                <div className="alert alert-success" style={{ marginTop: 8 }}>
                    🎉 You just unlocked the group discount! Everyone's been notified.
                </div>
            )}
        </div>
    );
};

export default GroupBuyWidget;

