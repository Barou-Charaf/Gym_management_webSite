import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { toast } from '../utils/notifications.js';
import { useCart } from '../context/CartContext';
import ShopDialog from './Shop/ShopDialog';
import CartItemImage from './Shop/CartItemImage';

const nameOf = name => name.replace(/^Demo · /, '');
const money = value => `MAD ${Number(value).toFixed(2)}`;

export default function CartModal({ isOpen, onClose, onOpenCheckout }) {
    const { items, removeFromCart, updateQuantity, getCartTotal, getCartCount } = useCart();
    const changeQuantity = (id, quantity) => {
        try { updateQuantity(id, quantity); }
        catch (error) { toast.error(error.message); }
    };
    const count = getCartCount();
    return <ShopDialog isOpen={isOpen} onClose={onClose} title="Your bag" eyebrow={`SALAM GYM SHOP / ${count} ${count === 1 ? 'ITEM' : 'ITEMS'}`} className="sg-bag-dialog">
        {items.length === 0 ? <div className="sg-bag-empty"><ShoppingBag size={40} strokeWidth={1.2} aria-hidden="true" /><h3>Room for something good.</h3><p>Your bag is empty. Find your next training essential.</p><button type="button" className="sg-shop-button" onClick={onClose}>Explore the shop<ArrowRight size={16} /></button></div> : <>
            <div className="sg-bag-items">
                {items.map(item => <article className="sg-bag-item" key={item.id}>
                    <CartItemImage item={item} />
                    <div className="sg-bag-item-info"><p className="sg-shop-eyebrow">TRAINING ESSENTIALS</p><h3>{nameOf(item.name)}</h3><p>{money(item.price)} <span>/ each</span></p>
                        {Number.isFinite(item.productQuantity) && <small>{item.productQuantity} available</small>}
                    </div>
                    <div className="sg-shop-stepper" aria-label={`Quantity for ${nameOf(item.name)}`}>
                        <button type="button" aria-label={`Decrease quantity of ${nameOf(item.name)}`} disabled={item.quantity <= 1} onClick={() => changeQuantity(item.id, item.quantity - 1)}><Minus size={14} /></button>
                        <output aria-label="Quantity">{item.quantity}</output>
                        <button type="button" aria-label={`Increase quantity of ${nameOf(item.name)}`} disabled={Number.isFinite(item.productQuantity) && item.quantity >= item.productQuantity} onClick={() => changeQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                    </div>
                    <div className="sg-bag-line-total"><strong>{money(item.price * item.quantity)}</strong><button type="button" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${nameOf(item.name)} from bag`}><Trash2 size={13} />Remove</button></div>
                </article>)}
            </div>
            <footer className="sg-bag-footer"><div className="sg-shop-total"><div><span>Bag total</span><small>{count} {count === 1 ? 'item' : 'items'} in your bag</small></div><strong>{money(getCartTotal())}</strong></div>
                <div className="sg-shop-actions"><button type="button" className="sg-shop-button is-secondary" onClick={onClose}>Continue shopping</button><button type="button" className="sg-shop-button" onClick={() => { onClose(); onOpenCheckout(); }}>Checkout<ArrowRight size={16} /></button></div>
            </footer>
        </>}
    </ShopDialog>;
}
