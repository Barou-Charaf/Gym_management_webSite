export default function PortalHeading({ title, description, eyebrow = 'YOUR SALAM GYM SPACE' }) {
    return <div className="portal-page-heading">
        <p className="portal-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="portal-page-description">{description}</p>}
    </div>;
}
