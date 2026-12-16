import ProductGallery from '../Shop/ProductGallery';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import './catalog-card.css';

export function CardLink({ to, children }) {
    return <Link className="catalog-card-action" to={to}>{children}<ArrowUpRight size={16} aria-hidden="true" /></Link>;
}

export default function CatalogCard({ image, images, title, category, description, demo, to, children }) {
    const [failedImage, setFailedImage] = useState(null);
    const visual = <>
        {image && failedImage !== image
            ? <img src={image} alt={title} loading="lazy" onError={() => setFailedImage(image)} />
            : <div className="catalog-card-placeholder"><ImageOff size={26} aria-hidden="true" /><span>Image coming soon</span></div>}
        {demo && <span className="catalog-card-badge">DEMO COLLECTION</span>}
        {to && <span className="catalog-card-image-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>}
    </>;
    return <article className="catalog-card">
        {images ? <ProductGallery images={images} title={title} compact demo={demo} /> : to ? <Link to={to} className="catalog-card-image" aria-label={`View ${title}`}>{visual}</Link> : <div className="catalog-card-image">{visual}</div>}
        <div className="catalog-card-content">
            <p className="catalog-card-category">{category}</p>
            <h3>{to ? <Link to={to}>{title}</Link> : title}</h3>
            {description && <p className="catalog-card-description">{description}</p>}
        </div>
        <div className="catalog-card-footer">{children}</div>
    </article>;
}
