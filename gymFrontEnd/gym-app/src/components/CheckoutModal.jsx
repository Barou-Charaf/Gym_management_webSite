import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Loader2, MapPin, ShoppingBag } from 'lucide-react';
import { toast } from '../utils/notifications.js';
import { useCart } from '../context/CartContext';
import { orderApi } from '../services/api';
import ShopDialog from './Shop/ShopDialog';
import CartItemImage from './Shop/CartItemImage';

const emptyForm = { firstName: '', lastName: '', phoneNumber: '', email: '', location: '' };
const fields = [
    { name: 'firstName', label: 'First name', autoComplete: 'given-name', placeholder: 'Your first name' },
    { name: 'lastName', label: 'Last name', autoComplete: 'family-name', placeholder: 'Your last name' },
    { name: 'phoneNumber', label: 'Phone number', type: 'tel', autoComplete: 'tel', placeholder: 'Your contact number' },
    { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
];

export default function CheckoutModal({ isOpen, onClose, onBackToBag }) {
    const { items, getCartTotal, getCartCount, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const submitting = useRef(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState(emptyForm);
    const handleChange = event => setFormData(previous => ({ ...previous, [event.target.name]: event.target.value }));
    const handleSubmit = async event => {
        event.preventDefault();
        if (submitting.current) return;
        const buyerInfo = Object.fromEntries(Object.entries(formData).map(([key, value]) => [key, value.trim()]));
        if (Object.values(buyerInfo).some(value => !value)) { setError('Please complete all delivery details.'); return; }
        if (!items.length) { setError('Your bag is empty. Add an item before placing an order.'); return; }
        submitting.current = true;
        setLoading(true);
        setError('');
        try {
            await orderApi.createOrder({ buyerInfo, items: items.map(item => ({ productId: item.id, quantity: item.quantity })) });
            clearCart();
            setFormData(emptyForm);
            toast.success('Order placed successfully!');
            onClose();
        } catch (err) {
            const response = err.response?.data;
            setError(typeof response === 'string' && response.length < 250 ? response : response?.error || response?.message || 'We couldn’t place your order. Please try again.');
        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    return <ShopDialog isOpen={isOpen} onClose={onClose} busy={loading} title="Checkout" eyebrow="SALAM GYM SHOP / THE FINAL STEP" className="sg-checkout-dialog">
        <form onSubmit={handleSubmit} className="sg-checkout-form" aria-busy={loading}>
            <div className="sg-checkout-layout">
                <section className="sg-checkout-details" aria-labelledby="delivery-heading">
                    <div className="sg-shop-section-heading"><MapPin size={18} aria-hidden="true" /><div><h3 id="delivery-heading">Your delivery details</h3><p>Tell us where your training essentials should go.</p></div></div>
                    <p className="sg-shop-required">All fields are required.</p>
                    {error && <p className="sg-shop-error" role="alert">{error}</p>}
                    <fieldset disabled={loading} className="sg-checkout-fields">
                        <legend className="sr-only">Buyer information</legend>
                        {fields.map(field => <div className="sg-shop-field" key={field.name}><label htmlFor={`checkout-${field.name}`}>{field.label}</label><input id={`checkout-${field.name}`} name={field.name} type={field.type || 'text'} autoComplete={field.autoComplete} placeholder={field.placeholder} value={formData[field.name]} onChange={handleChange} required /></div>)}
                        <div className="sg-shop-field is-full"><label htmlFor="checkout-location">Delivery address</label><textarea id="checkout-location" name="location" autoComplete="street-address" placeholder="Street address, neighborhood, and city" rows={3} value={formData.location} onChange={handleChange} required /><small>Include any details that will help us find you.</small></div>
                    </fieldset>
                </section>
                <aside className="sg-checkout-summary" aria-label="Order summary">
                    <div className="sg-shop-section-heading"><ShoppingBag size={18} aria-hidden="true" /><h3>In your bag <span>({getCartCount()})</span></h3></div>
                    <div className="sg-checkout-items">{items.length ? items.map(item => <article className="sg-checkout-item" key={item.id}><CartItemImage item={item} /><div><h4>{item.name.replace(/^Demo · /, '')}</h4><p>Qty {item.quantity} <span>× MAD {Number(item.price).toFixed(2)}</span></p><strong>MAD {(item.price * item.quantity).toFixed(2)}</strong></div></article>) : <p>Your bag is empty.</p>}</div>
                    <div className="sg-shop-total"><span>Order total</span><strong>MAD {getCartTotal().toFixed(2)}</strong></div>
                    <p className="sg-checkout-note">Review your items and contact details before placing your order.</p>
                </aside>
            </div>
            <footer className="sg-checkout-footer"><button type="button" className="sg-shop-back" disabled={loading} onClick={onBackToBag || onClose}><ArrowLeft size={15} />{onBackToBag ? 'Back to bag' : 'Continue shopping'}</button><button type="submit" className="sg-shop-button" disabled={loading || !items.length}>{loading ? <><Loader2 size={16} className="animate-spin" />Placing order…</> : <>Place order<ArrowRight size={16} /></>}</button></footer>
        </form>
    </ShopDialog>;
}
