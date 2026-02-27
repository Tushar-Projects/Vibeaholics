// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Restore session from localStorage on app load
        const stored = localStorage.getItem('nhce_user');
        const token = localStorage.getItem('nhce_token');
        if (stored && token) {
            setUser(JSON.parse(stored));
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        setLoading(false);
    }, []);

    const login = (userData, token) => {
        localStorage.setItem('nhce_token', token);
        localStorage.setItem('nhce_user', JSON.stringify(userData));
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('nhce_token');
        localStorage.removeItem('nhce_user');
        delete axiosInstance.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, isVerified: user?.isVerified }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
