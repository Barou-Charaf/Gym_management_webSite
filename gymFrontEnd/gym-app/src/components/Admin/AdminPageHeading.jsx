export default function AdminPageHeading({ title, description, eyebrow = 'CLUB MANAGEMENT', children }) {
    return <div className="admin-page-heading"><div><p className="admin-eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="admin-page-description">{description}</p>}</div>{children && <div className="admin-heading-actions">{children}</div>}</div>;
}
