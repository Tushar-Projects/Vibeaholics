// frontend/src/components/auction/AuctionTimer.jsx
// Phase 4 — Live countdown timer (updates every second)

import { useEffect, useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');

const formatCountdown = (ms) => {
    if (ms <= 0) return null; // Ended
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return { h, m, s, totalSec };
};

/**
 * Props:
 *   endsAt  — ISO date string or Date object
 *   compact — if true, renders a small inline timer (for auction cards)
 *             if false, renders the full large timer (for auction detail page)
 */
const AuctionTimer = ({ endsAt, compact = false }) => {
    const endMs = new Date(endsAt).getTime();
    const [remaining, setRemaining] = useState(() => endMs - Date.now());

    useEffect(() => {
        if (remaining <= 0) return;
        const id = setInterval(() => {
            const left = endMs - Date.now();
            setRemaining(left);
            if (left <= 0) clearInterval(id);
        }, 1000);
        return () => clearInterval(id);
    }, [endMs]);

    const ended = remaining <= 0;
    const parsed = !ended ? formatCountdown(remaining) : null;

    // ── Compact variant (used in cards) ─────────────────────────────────────
    if (compact) {
        if (ended) return <span className="timer-badge timer-badge--ended">⏱ Auction Ended</span>;
        const urgent = parsed.totalSec < 3600; // < 1 hour → red
        return (
            <span className={`timer-badge ${urgent ? 'timer-badge--urgent' : 'timer-badge--ok'}`}>
                ⏱ {parsed.h > 0 ? `${pad(parsed.h)}h ` : ''}{pad(parsed.m)}m {pad(parsed.s)}s
            </span>
        );
    }

    // ── Full variant (used on auction detail page) ───────────────────────────
    if (ended) {
        return (
            <div className="timer-full timer-full--ended">
                <span className="timer-full__label">Auction Ended</span>
            </div>
        );
    }

    const urgent = parsed.totalSec < 3600;
    return (
        <div className={`timer-full ${urgent ? 'timer-full--urgent' : ''}`}>
            <span className="timer-full__label">Ends in</span>
            <div className="timer-full__segments">
                {parsed.h > 0 && (
                    <>
                        <div className="timer-segment">
                            <span className="timer-digit">{pad(parsed.h)}</span>
                            <span className="timer-unit">hrs</span>
                        </div>
                        <span className="timer-colon">:</span>
                    </>
                )}
                <div className="timer-segment">
                    <span className="timer-digit">{pad(parsed.m)}</span>
                    <span className="timer-unit">min</span>
                </div>
                <span className="timer-colon">:</span>
                <div className="timer-segment">
                    <span className="timer-digit">{pad(parsed.s)}</span>
                    <span className="timer-unit">sec</span>
                </div>
            </div>
        </div>
    );
};

export default AuctionTimer;
