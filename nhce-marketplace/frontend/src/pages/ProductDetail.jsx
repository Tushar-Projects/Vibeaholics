// src/pages/ProductDetail.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import GroupBuyWidget from '../components/products/GroupBuyWidget';
import ChatRoom from '../components/chat/ChatRoom';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
    const { id } = useParams();
    const { user, isVerified } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosInstance.get(`/products/${id}`)
            .then(({ data }) => setProduct(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p>Loading...</p>;
    if (!product) return <p>Product not found.</p>;

    return (
        <div className="product-detail">
            {/* Image Gallery */}
            <div className="image-gallery">
                {product.images.map((img, i) => <img key={i} src={img} alt={`${product.title} ${i + 1}`} />)}
            </div>

            {/* Info */}
            <h1>{product.title}</h1>
            <p className="price">₹{product.price}</p>
            <p className="dept-badge">{product.dept}</p>
            <p className="description">{product.description}</p>
            <p className="seller">Sold by: {product.seller?.name} ({product.seller?.dept})</p>

            {/* Group Buy */}
            <GroupBuyWidget productId={id} />

            {/* Reviews section stub — FE1 will complete */}
            {!isVerified && (
                <p className="unverified-notice">Verify your NHCE ID to post reviews.</p>
            )}

            {/* Product Chat */}
            {user && <ChatRoom productId={id} />}
        </div>
    );
};

export default ProductDetail;
