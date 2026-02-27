// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Navbar from './components/layout/Navbar';
import ToastAlerts from './components/layout/ToastAlerts';

import Login from './pages/Login';
import Register from './pages/Register';
import DepartmentFeed from './pages/DepartmentFeed';
import ProductDetail from './pages/ProductDetail';
import LiveAuctions from './pages/LiveAuctions';
import AuctionDetail from './pages/AuctionDetail';
import SellItem from './pages/SellItem';
import Checkout from './pages/Checkout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ padding: 40, textAlign: 'center' }}>Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <>
    <Navbar />
    <ToastAlerts />
    <main className="main-content">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Navigate to="/feed/CSE" replace />} />
        <Route path="/feed/:dept" element={<DepartmentFeed />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/auctions" element={<LiveAuctions />} />
        <Route path="/auctions/:id" element={<ProtectedRoute><AuctionDetail /></ProtectedRoute>} />
        <Route path="/sell" element={<ProtectedRoute><SellItem /></ProtectedRoute>} />
        <Route path="/checkout/:id" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      </Routes>
    </main>
  </>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
