import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function DetailImage({ src, alt, ...props }) {
    const [failed, setFailed] = useState(null);
    return src && failed !== src
        ? <img src={src} alt={alt} onError={() => setFailed(src)} {...props} />
        : <div className="detail-image-empty"><ImageOff size={30} aria-hidden="true" /><span>Image coming soon</span></div>;
}
