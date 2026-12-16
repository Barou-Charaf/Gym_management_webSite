import { API_BASE_URL } from '../../config.js';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ShoppingCart, Minus, Plus, Package, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { productApi } from '../../services/api';
import { useCart } from '../../context/CartContext';
import CartModal from '../../components/CartModal';
import CheckoutModal from '../../components/CheckoutModal';
import Header from '../../components/Layout/Header';
import Footer from '../../components/Layout/Footer';
import CatalogCard, { CardLink } from '../../components/Catalog/CatalogCard';
import DetailImage from '../../components/Details/DetailImage';
import '../../components/Details/details.css';

const imageUrl = (url) => !url ? null : /^https?:\/\//i.test(url) ? url : `${API_BASE_URL}${url}`;
const displayName = (name = '') => name.replace(/^Demo · /, '');

export default function ProductDetail() {
    const { productId } = useParams();
    const { addToCart, getCartCount, items: cartItems } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCartModal, setShowCartModal] = useState(false);
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setProduct(null);
        setError(null);
        setRelatedProducts([]);
        setSelectedImage(0);
        setQuantity(1);
        productApi.getProductById(productId).then(({ data }) => {
            if (!active) return;
            setProduct(data);
            // Recommendations are optional: failure must not hide the product.
            productApi.getAllProducts().then(({ data: catalog }) => {
                if (!active) return;
                setRelatedProducts(catalog.filter(p => p.id !== data.id)
                    .sort((a, b) => Number(b.category === data.category) - Number(a.category === data.category)).slice(0, 4));
            }).catch(() => {});
        }).catch(() => { if (active) setError('We couldn’t load this product. Please return to the shop and try again.'); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [productId]);

    const inCart = cartItems.find(item => item.id === product?.id)?.quantity || 0;
    const available = Math.max(0, (product?.quantity || 0) - inCart);
    const selectedQuantity = available ? Math.min(quantity, available) : 0;
    const addProduct = () => {
        if (!available || selectedQuantity < 1) return;
        try { addToCart(product, selectedQuantity); toast.success(`${selectedQuantity} ${displayName(product.name)} added to cart`); }
        catch (err) { toast.error(err.message); }
    };

    return <div className="sg-detail min-h-screen">
        <Header />
        <main className="detail-container">
            <div className="detail-toolbar">
                <Link to="/shop" className="detail-back"><ArrowLeft size={15} aria-hidden="true" />Back to shop</Link>
                <button className="detail-button detail-button-outline" onClick={() => setShowCartModal(true)}><ShoppingCart size={15} aria-hidden="true" />Bag ({getCartCount()})</button>
            </div>
            {loading ? <div className="detail-state" role="status"><Loader2 className="animate-spin" />Loading your next training essential…</div>
                : error || !product ? <div className="detail-state"><h1>Product unavailable</h1><p>{error || 'This product could not be found.'}</p><Link to="/shop" className="detail-button">Explore the shop</Link></div>
                : <>
                    <section className="detail-product-grid" aria-labelledby="product-title">
                        <div className="detail-gallery">
                            <div className="detail-main-image">
                                <DetailImage src={imageUrl(product.imageUrls?.[selectedImage])} alt={displayName(product.name)} />
                                {product.name.startsWith('Demo · ') && <span className="detail-image-label">DEMO COLLECTION</span>}
                            </div>
                            {product.imageUrls?.length > 1 && <div className="detail-thumbnails" aria-label="Product images">
                                {product.imageUrls.map((url, i) => <button key={`${url}-${i}`} aria-label={`View image ${i + 1}`} aria-pressed={selectedImage === i} onClick={() => setSelectedImage(i)}>
                                    <DetailImage src={imageUrl(url)} alt={`${displayName(product.name)}, view ${i + 1}`} loading="lazy" />
                                </button>)}
                            </div>}
                            <p className="detail-image-caption">SALAM GYM <span>ESSENTIALS FOR YOUR EVERYDAY TRAINING</span></p>
                        </div>
                        <div className="detail-product-info">
                            <p className="detail-eyebrow">{product.category || 'TRAINING ESSENTIALS'}</p>
                            <h1 id="product-title">{displayName(product.name)}</h1>
                            <p className="detail-intro">{product.description?.replace(' Sample catalog item, not available for purchase.', '') || 'Explore this training essential from the Salam Gym collection.'}</p>
                            <div className="detail-purchase-panel">
                                <div className="detail-price-row"><p className="detail-price"><small>MAD</small>{Number(product.price).toFixed(2)}</p><span className={`detail-stock ${product.quantity > 0 ? 'is-available' : ''}`}>{product.quantity > 0 ? 'In stock' : 'Currently unavailable'}</span></div>
                                {available > 0 && <div className="detail-quantity-row"><label htmlFor="product-quantity">Quantity</label><div className="detail-quantity">
                                    <button aria-label="Decrease quantity" disabled={selectedQuantity <= 1} onClick={() => setQuantity(selectedQuantity - 1)}><Minus size={15} /></button>
                                    <input id="product-quantity" type="number" min="1" max={available} value={selectedQuantity} onChange={e => setQuantity(Math.min(available, Math.max(1, Number.parseInt(e.target.value, 10) || 1)))} />
                                    <button aria-label="Increase quantity" disabled={selectedQuantity >= available} onClick={() => setQuantity(selectedQuantity + 1)}><Plus size={15} /></button>
                                </div></div>}
                                <button className="detail-button detail-add-button" onClick={addProduct} disabled={!available}><ShoppingCart size={17} aria-hidden="true" />{product.quantity <= 0 ? 'Out of stock' : !available ? 'Maximum quantity in your bag' : 'Add to bag'}<ArrowUpRight size={17} aria-hidden="true" /></button>
                                {inCart > 0 && <p className="detail-small">{inCart} already in your bag.</p>}
                                {product.name.startsWith('Demo · ') && <p className="detail-small">This is a sample catalog item and is not available for purchase.</p>}
                            </div>
                            <div className="detail-product-note"><Package size={21} strokeWidth={1.4} aria-hidden="true" /><div><h2>Make room for your next rep.</h2><p>Explore the collection and find the essentials that fit your routine.</p></div></div>
                            <dl className="detail-specs"><div><dt>Collection</dt><dd>{product.category || 'Gym essentials'}</dd></div><div><dt>Availability</dt><dd>{product.quantity > 0 ? `${product.quantity} in stock` : 'Out of stock'}</dd></div></dl>
                        </div>
                    </section>
                    {relatedProducts.length > 0 && <section className="detail-related" aria-labelledby="related-heading">
                        <div className="detail-section-heading"><div><p className="detail-eyebrow">KEEP EXPLORING</p><h2 id="related-heading">More for your routine.</h2></div><Link to="/shop" className="detail-back">View the collection<ArrowUpRight size={16} /></Link></div>
                        <div className="detail-related-grid">{relatedProducts.map(p => <CatalogCard key={p.id} image={imageUrl(p.imageUrls?.[0])} title={displayName(p.name)} category={p.category || 'Essentials'} description={p.description?.replace(' Sample catalog item, not available for purchase.', '')} demo={p.name.startsWith('Demo · ')} to={`/products/${p.id}`}>
                            <span className="catalog-card-price"><small>MAD</small>{Number(p.price).toFixed(2)}</span><CardLink to={`/products/${p.id}`}>Details</CardLink>
                        </CatalogCard>)}</div>
                    </section>}
                </>}
        </main>
        <Footer />
        <CartModal isOpen={showCartModal} onClose={() => setShowCartModal(false)} onOpenCheckout={() => setShowCheckoutModal(true)} />
        <CheckoutModal isOpen={showCheckoutModal} onClose={() => setShowCheckoutModal(false)} />
    </div>;
}
