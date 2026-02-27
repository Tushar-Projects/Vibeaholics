// src/pages/DepartmentFeed.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import ProductCard from '../components/products/ProductCard';

const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];

const DepartmentFeed = () => {
    const { dept } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeDept, setActiveDept] = useState(dept || 'CSE');

    useEffect(() => {
        setLoading(true);
        axiosInstance.get(`/departments/${activeDept}/feed`)
            .then(({ data }) => setProducts(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [activeDept]);

    return (
        <div className="feed-container">
            {/* Department Tabs */}
            <div className="dept-tabs">
                {DEPARTMENTS.map((d) => (
                    <button key={d} className={activeDept === d ? 'active' : ''} onClick={() => setActiveDept(d)}>
                        {d}
                    </button>
                ))}
            </div>

            <h2>{activeDept} Department Feed</h2>

            {loading ? (
                <p>Loading products...</p>
            ) : products.length === 0 ? (
                <p>No products listed yet. Be the first!</p>
            ) : (
                <div className="product-grid">
                    {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
            )}
        </div>
    );
};

export default DepartmentFeed;
