// frontend/src/pages/DepartmentFeed.jsx
// Phase 3 — Product feed with dept-silo filter pills

import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import ProductCard from '../components/products/ProductCard';

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];
const SORT_OPTIONS = [
    { value: 'trend', label: '🔥 Trending' },
    { value: 'newest', label: '🆕 Newest' },
    { value: 'price_asc', label: '₹ Low → High' },
    { value: 'price_desc', label: '₹ High → Low' },
];

const SkeletonCard = () => (
    <div className="product-card skeleton-card">
        <div className="skeleton skeleton--img" />
        <div className="product-card__body">
            <div className="skeleton skeleton--tag" />
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--price" />
        </div>
    </div>
);

const DepartmentFeed = () => {
    const { dept } = useParams();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sort, setSort] = useState('trend');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');

    const activeDept = dept || 'CSE';

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams({ dept: activeDept, sort, limit: '24' });
            if (search) params.append('q', search);

            const { data } = await axiosInstance.get(`/products?${params}`);
            setProducts(data.products || []);
        } catch (err) {
            setError('Failed to load products. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    }, [activeDept, sort, search]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    return (
        <div className="feed-page">
            {/* ── Dept Pills ─────────────────────────────────────────────────── */}
            <div className="dept-pill-row">
                {DEPARTMENTS.map((d) => (
                    <button
                        key={d}
                        className={`dept-pill ${activeDept === d ? 'dept-pill--active' : ''}`}
                        onClick={() => navigate(`/feed/${d}`)}
                    >
                        {d}
                    </button>
                ))}
            </div>

            {/* ── Controls Bar ───────────────────────────────────────────────── */}
            <div className="feed-controls">
                <div className="feed-heading">
                    <h1 className="feed-title">
                        {activeDept} <span className="feed-title-accent">Marketplace</span>
                    </h1>
                    {!loading && (
                        <span className="product-count">{products.length} listings</span>
                    )}
                </div>

                <div className="feed-actions">
                    {/* Search */}
                    <form className="search-form" onSubmit={handleSearch}>
                        <input
                            className="search-input"
                            placeholder="Search listings..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                        <button type="submit" className="search-btn">🔍</button>
                    </form>

                    {/* Sort */}
                    <select
                        className="sort-select"
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                    >
                        {SORT_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ── Grid ───────────────────────────────────────────────────────── */}
            {error && <div className="alert alert-error">{error}</div>}

            {loading ? (
                <div className="product-grid">
                    {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            ) : products.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-state__icon">🛒</span>
                    <h2>No listings yet</h2>
                    <p>Be the first to list something in {activeDept}!</p>
                </div>
            ) : (
                <div className="product-grid">
                    {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
            )}
        </div>
    );
};

export default DepartmentFeed;
