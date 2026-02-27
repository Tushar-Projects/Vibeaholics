// src/components/layout/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout, isVerified } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">🎓 NHCE Marketplace</Link>
            <div className="navbar-links">
                <Link to="/feed/CSE">Browse</Link>
                <Link to="/auctions">Live Auctions</Link>
                {user ? (
                    <>
                        <span className="user-info">
                            {user.name} {isVerified ? '✅' : '⚠️'}
                        </span>
                        <button onClick={handleLogout} className="logout-btn">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
