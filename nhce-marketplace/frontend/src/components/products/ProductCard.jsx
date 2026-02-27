// frontend/src/components/products/ProductCard.jsx
// Phase 3 (fix) — Buy Now vs Live Auction badge distinction

import { Link } from 'react-router-dom';

const CONDITION_COLORS = {
    New: '#22c55e',
    Good: '#6c63ff',
    Fair: '#f59e0b',
};

const ProductCard = ({ product }) => {
    const {
        id,
        title,
        price,
        images,
        dept,
        condition = 'Good',
        trendScore = 0,
        seller,
        auction,   // present if product is listed as an auction
        isSold,
    } = product;

    const imageUrl = images?.[0] || null;
    const isTrending = trendScore > 80;
    const isAuction = !!auction && auction.isActive;
    const currentBid = auction?.currentBid;

    return (
        <Link to={`/products/${id}`} className={`product-card ${isSold ? 'product-card--sold' : ''}`} aria-label={`View ${title}`}>
            {/* Image */}
            <div className="product-card__img-wrap">
                {imageUrl ? (
                    <img src={imageUrl} alt={title} className="product-card__img" loading="lazy" />
                ) : (
                    <div className="product-card__no-img">📦</div>
                )}

                <div className="product-card__badges">
                    {/* Auction vs Buy Now indicator */}
                    {isAuction ? (
                        <span className="badge badge--auction">🔨 Auction</span>
                    ) : (
                        <span className="badge badge--buynow">🛒 Buy Now</span>
                    )}
                    {/* Condition */}
                    <span
                        className="badge badge--condition"
                        style={{ '--badge-color': CONDITION_COLORS[condition] || '#6c63ff' }}
                    >
                        {condition}
                    </span>
                    {isTrending && <span className="badge badge--trending">🔥</span>}
                </div>

                {isSold && <div className="product-card__sold-overlay">SOLD</div>}
            </div>

            {/* Body */}
            <div className="product-card__body">
                <span className="dept-tag">{dept}</span>
                <h3 className="product-card__title">{title}</h3>

                <div className="product-card__footer">
                    {isAuction ? (
                        <div className="product-card__auction-price">
                            <span className="auction-label">Current bid</span>
                            <span className="product-card__price">
                                ₹{(currentBid || auction?.startPrice || price).toLocaleString('en-IN')}
                            </span>
                        </div>
                    ) : (
                        <span className="product-card__price">₹{price.toLocaleString('en-IN')}</span>
                    )}
                    {seller && (
                        <span className="product-card__seller">by {seller.name.split(' ')[0]}</span>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
