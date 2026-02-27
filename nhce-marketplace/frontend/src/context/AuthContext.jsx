// frontend/src/context/AuthContext.jsx
// Phase 2 — Global auth state + register/login/logout actions

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true); // true until session is restored

    // ── Restore session on page load ──────────────────────────────────────────
    useEffect(() => {
        try {
            const storedToken = localStorage.getItem('nhce_token');
            const storedUser = localStorage.getItem('nhce_user');
            if (storedToken && storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setToken(storedToken);
                setUser(parsedUser);
                axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
            }
        } catch {
            // Corrupt localStorage — clear it
            localStorage.removeItem('nhce_token');
            localStorage.removeItem('nhce_user');
        } finally {
            setLoading(false);
        }
    }, []);

    // ── Persist session to localStorage ──────────────────────────────────────
    const persistSession = (userData, jwt) => {
        localStorage.setItem('nhce_token', jwt);
        localStorage.setItem('nhce_user', JSON.stringify(userData));
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
        setToken(jwt);
        setUser(userData);
    };

    // ── LOGIN ─────────────────────────────────────────────────────────────────
    const login = useCallback(async ({ email, password }) => {
        const { data } = await axiosInstance.post('/auth/login', { email, password });
        persistSession(data.user, data.token);
        return data.user;
    }, []);

    // ── REGISTER (with FormData for ID card image) ────────────────────────────
    /**
     * @param {Object} fields  - { name, email, password, dept, phone }
     * @param {File}   idCard  - The NHCE ID card image file
     */
    const register = useCallback(async (fields, idCard) => {
        const formData = new FormData();
        formData.append('name', fields.name);
        formData.append('email', fields.email);
        formData.append('password', fields.password);
        formData.append('dept', fields.dept);
        if (fields.phone) formData.append('phone', fields.phone);
        formData.append('idCard', idCard); // Must match multer field name

        const { data } = await axiosInstance.post('/auth/register', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

        persistSession(data.user, data.token);
        return data.user;
    }, []);

    // ── LOGOUT ────────────────────────────────────────────────────────────────
    const logout = useCallback(() => {
        localStorage.removeItem('nhce_token');
        localStorage.removeItem('nhce_user');
        delete axiosInstance.defaults.headers.common['Authorization'];
        setToken(null);
        setUser(null);
    }, []);

    const value = {
        user,
        token,
        loading,
        isVerified: user?.isVerified ?? false,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ── useAuth hook ──────────────────────────────────────────────────────────
export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
    return ctx;
};
