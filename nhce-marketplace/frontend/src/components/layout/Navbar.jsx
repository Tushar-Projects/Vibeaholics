// frontend/src/components/layout/Navbar.jsx
// Phase 3 (fix) — Rebranded to Parrot, dept links removed

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout, isVerified } = useAuth();
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            {/* Brand */}
            <Link to="/feed/CSE" className="navbar-brand">
                <span className="brand-icon">🦜</span>
                <span className="brand-text">Parrot<span className="brand-accent">.</span></span>
            </Link>

            {/* Right: Auctions + User */}
            <div className="navbar-right">
                <Link to="/auctions" className="nav-auctions-btn">
                    🔨 Live Auctions
                </Link>

                {user ? (
                    <div className="user-dropdown" ref={dropdownRef}>
                        <button
                            className="user-avatar-btn"
                            onClick={() => setDropdownOpen((o) => !o)}
                            aria-expanded={dropdownOpen}
                        >
                            <span className="user-avatar-circle">
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="user-avatar-name">{user.name.split(' ')[0]}</span>
                            {isVerified && <span className="verified-badge" title="Verified NHCE Student">✅</span>}
                            <span className="dropdown-caret">▾</span>
                        </button>

                        {dropdownOpen && (
                            <div className="dropdown-menu">
                                <div className="dropdown-header">
                                    <p className="dropdown-name">{user.name}</p>
                                    <p className="dropdown-meta">{user.dept} · {isVerified ? 'Verified ✅' : 'Unverified ⚠️'}</p>
                                </div>
                                <div className="dropdown-divider" />
                                <Link to="/sell" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                    ➕ Sell an Item
                                </Link>
                                <button className="dropdown-item dropdown-item--danger" onClick={handleLogout}>
                                    🚪 Logout
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="navbar-auth">
                        <Link to="/login" className="btn-ghost btn-sm">Login</Link>
                        <Link to="/register" className="btn-primary btn-sm">Register</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
