import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import DetailImage from '../Details/DetailImage';
import ShopDialog from './ShopDialog';
import './product-gallery.css';

export default function ProductGallery({ images = [], title, compact = false, demo = false }) {
    const photos = images.filter(Boolean);
    const [selected, setSelected] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const index = photos.length ? selected % photos.length : 0;
    const move = direction => setSelected((index + direction + photos.length) % photos.length);
    const navigation = <>
        {photos.length > 1 && <>
            <button type="button" className="sg-gallery-arrow is-prev" aria-label={`Previous image of ${title}`} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
            <button type="button" className="sg-gallery-arrow is-next" aria-label={`Next image of ${title}`} onClick={() => move(1)}><ChevronRight size={20} /></button>
            <span className="sg-gallery-count" role="status" aria-live="polite">{index + 1} / {photos.length}</span>
        </>}
    </>;
    const thumbnails = photos.length > 1 && <div className="sg-gallery-thumbnails" aria-label={`${title} images`}>
        {photos.map((src, i) => <button type="button" key={`${src}-${i}`} aria-label={`Show image ${i + 1} of ${title}`} aria-pressed={index === i} onClick={() => setSelected(i)}>
            <DetailImage src={src} alt="" loading="lazy" />
        </button>)}
    </div>;

    return <>
        <div className={`sg-product-gallery ${compact ? 'is-compact' : ''}`}>
            <div className="sg-gallery-stage">
                <button type="button" className="sg-gallery-open" disabled={!photos.length} aria-label={`Enlarge image ${index + 1} of ${title}`} onClick={() => setExpanded(true)}>
                    <DetailImage src={photos[index]} alt={`${title}, image ${index + 1}`} loading={compact ? 'lazy' : 'eager'} />
                    {!!photos.length && <span className="sg-gallery-expand"><Expand size={15} aria-hidden="true" /><span>View larger</span></span>}
                </button>
                {demo && <span className="sg-gallery-badge">DEMO COLLECTION</span>}
                {navigation}
            </div>
            {!compact && thumbnails}
        </div>
        <ShopDialog isOpen={expanded} onClose={() => setExpanded(false)} title={title} eyebrow="PRODUCT GALLERY" className="sg-lightbox"
            onKeyDown={event => {
                if (photos.length < 2) return;
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
                }
            }}>
            <div className="sg-lightbox-stage"><DetailImage src={photos[index]} alt={`${title}, image ${index + 1} of ${photos.length}`} />{navigation}</div>
            <div className="sg-lightbox-bottom">{thumbnails}<p>{photos.length > 1 ? 'Full image · Use the arrows to explore' : 'Full image'}</p></div>
        </ShopDialog>
    </>;
}
