import coachingPhoto from '../../assets/coaching-session.png';

export default function PortalWelcome({ name, coach = false, children }) {
    return <section className="portal-welcome">
        <div className="portal-welcome-copy">
            <p className="portal-eyebrow">{coach ? 'YOUR COACHING SPACE' : 'YOUR JOURNEY, YOUR PACE'}</p>
            <h1>Welcome back{ name ? `, ${name}` : '' }.</h1>
            <p>{coach ? 'A little guidance. A lot of progress. Make every session count.' : 'A little stronger, every day. Let’s make time for you.'}</p>
            {children && <div className="portal-welcome-actions">{children}</div>}
        </div>
        <div className="portal-welcome-photo" aria-hidden="true"><img src={coachingPhoto} alt="" /><span>SALAM GYM <small>STRONGER TOGETHER</small></span></div>
    </section>;
}
