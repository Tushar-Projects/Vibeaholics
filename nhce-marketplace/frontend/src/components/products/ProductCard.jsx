// src/components/products/ProductCard.jsx
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    return (
        <Link to={`/products/${product.id}`} className="product-card">
            <img
                src={product.images?.[0] || '/placeholder.png'}
                alt={product.title}
                className="product-card-img"
            />
            <div className="product-card-body">
                <span className="dept-badge">{product.dept}</span>
                <h3>{product.title}</h3>
                <p className="price">₹{product.price}</p>
                {product.trendScore > 50 && <span className="trending-badge">🔥 Trending</span>}
            </div>
        </Link>
    );
};

export default ProductCard;
