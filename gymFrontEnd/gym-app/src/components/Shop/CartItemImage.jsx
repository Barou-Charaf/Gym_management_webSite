import { API_BASE_URL } from '../../config';
import DetailImage from '../Details/DetailImage';

export default function CartItemImage({ item }) {
    const src = !item.imageUrl ? null : /^https?:\/\//i.test(item.imageUrl) ? item.imageUrl : `${API_BASE_URL}${item.imageUrl}`;
    return <div className="sg-cart-image"><DetailImage src={src} alt={item.name.replace(/^Demo · /, '')} /></div>;
}
