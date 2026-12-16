import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Dumbbell, MapPin, MoveUpRight, Sparkles, Star, Target, Users } from 'lucide-react';
import { API_BASE_URL } from '../config.js';
import { coachApi, announcementApi } from '../services/api';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import LocationMap from '../components/LocationMap';
import heroImage from '../assets/training-hero.png';
import coachingImage from '../assets/coaching-session.png';
import './home.css';

const trainingOptions = [
    { number: '01', icon: <Dumbbell size={29} strokeWidth={1.4} aria-hidden="true" />, title: 'Make strength a habit.', description: 'From your first rep to your next personal best. Find the equipment and the space to keep moving forward.', link: '/equipment', label: 'Explore the gym' },
    { number: '02', icon: <Target size={29} strokeWidth={1.4} aria-hidden="true" />, title: 'A little guidance. A lot of growth.', description: 'Connect with a trainer who understands your goals and helps you build confidence with every session.', link: '/trainers', label: 'Meet your trainer' },
    { number: '03', icon: <Users size={29} strokeWidth={1.4} aria-hidden="true" />, title: 'Find your people.', description: 'Showing up is easier when you feel you belong. Join a community that makes room for every starting point.', link: '/signup', label: 'Join the community' },
];

const questions = [
    { question: 'I’m new to the gym. Is Salam Gym for me?', answer: 'Absolutely. You don’t need to be fit to get started. Come as you are, explore the equipment, and talk with a trainer about a routine that fits your starting point.' },
    { question: 'How do I become a member?', answer: 'Use the “Join the club” button to send a membership request. Our team will review your request and help you with the next steps and available membership options.' },
    { question: 'Can I work with a personal trainer?', answer: 'Yes. Browse the trainer profiles to learn about their experience and specialties. Once your membership is active, you can manage your training bookings through your dashboard.' },
    { question: 'Where can I find the gym?', answer: 'Salam Gym is in Ouled Zmam, near Fkih Ben Saleh, Morocco. Use the directions link below to find the area, or contact us through our social pages before your first visit.' },
];

const imageUrl = (url) => {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? url : `/uploads/profile-pictures/${url}`}`;
};

function TrainerCard({ coach }) {
    const [imageFailed, setImageFailed] = useState(false);
    const name = `${coach.firstName || ''} ${coach.lastName || ''}`.trim() || 'Salam Gym trainer';
    const rating = Number(coach.averageRating);
    return (
        <Link to={`/trainers/${coach.id}`} className="sg-trainer-card">
            <div className="sg-trainer-photo">
                {coach.profilePictureUrl && !imageFailed ? (
                    <img src={imageUrl(coach.profilePictureUrl)} alt={name} loading="lazy" onError={() => setImageFailed(true)} />
                ) : <span className="sg-trainer-initials" aria-hidden="true">{coach.firstName?.[0]}{coach.lastName?.[0] || 'SG'}</span>}
                <span className="sg-trainer-arrow"><ArrowUpRight size={20} aria-hidden="true" /></span>
            </div>
            <div className="sg-trainer-meta">
                <h3>{name}</h3>
                {rating > 0 && <span className="sg-trainer-rating"><Star size={13} fill="currentColor" aria-hidden="true" />{rating.toFixed(1)}</span>}
            </div>
            <p>{coach.specialties || coach.bio || 'Personal training & support'}</p>
        </Link>
    );
}

export default function Home() {
    const [coaches, setCoaches] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [loadingCoaches, setLoadingCoaches] = useState(true);
    const [coachError, setCoachError] = useState(false);
    const [openQuestion, setOpenQuestion] = useState(0);

    useEffect(() => {
        let active = true;
        coachApi.getTopRatedCoaches(4)
            .then(({ data }) => { if (active) setCoaches(Array.isArray(data) ? data : []); })
            .catch(() => { if (active) setCoachError(true); })
            .finally(() => { if (active) setLoadingCoaches(false); });
        announcementApi.getLatestAnnouncements()
            .then(({ data }) => { if (active) setAnnouncements(Array.isArray(data) ? data.slice(0, 3) : []); })
            .catch(() => { /* Keep the landing page useful when there are no public updates. */ });
        return () => { active = false; };
    }, []);

    return (
        <div className="sg-home">
            <a href="#main-content" className="sg-skip-link">Skip to content</a>
            <Header />
            <main id="main-content">
                <section className="sg-hero" aria-labelledby="hero-heading">
                    <img className="sg-hero-image" src={heroImage} alt="An athlete preparing for a dumbbell workout" fetchPriority="high" width="1536" height="1024" />
                    <div className="sg-hero-shade" />
                    <div className="sg-hero-inner">
                        <div className="sg-hero-topline"><span className="sg-eyebrow"><i />MORE THAN A GYM. YOUR NEXT CHAPTER.</span><span className="sg-hero-location"><MapPin size={13} aria-hidden="true" /> OULED ZMAM, MOROCCO</span></div>
                        <div className="sg-hero-copy">
                            <h1 id="hero-heading">A LITTLE<br />STRONGER.<br /><span>EVERY DAY.</span></h1>
                            <p>Show up for yourself. Find your rhythm.<br />Build a stronger you, with a community behind you.</p>
                            <div className="sg-hero-actions">
                                <Link to="/signup" className="sg-button sg-button-red">Start your journey <ArrowUpRight size={19} aria-hidden="true" /></Link>
                                <a href="#training" className="sg-hero-explore">Explore the gym <ArrowDown size={16} aria-hidden="true" /></a>
                            </div>
                        </div>
                        <div className="sg-hero-bottom"><span>YOUR PACE. YOUR PROGRESS.</span><span className="sg-hero-note"><i /> A fresh start begins with one rep.</span><a href="#training" aria-label="Discover training at Salam Gym"><ArrowDown size={20} aria-hidden="true" /></a></div>
                    </div>
                </section>

                <div className="sg-values-strip" aria-label="Our approach">
                    <div><Dumbbell size={20} strokeWidth={1.5} aria-hidden="true" /><span>TRAIN WITH PURPOSE</span></div>
                    <span className="sg-strip-star" aria-hidden="true">✳</span>
                    <div><Target size={20} strokeWidth={1.5} aria-hidden="true" /><span>PROGRESS AT YOUR PACE</span></div>
                    <span className="sg-strip-star" aria-hidden="true">✳</span>
                    <div><Users size={20} strokeWidth={1.5} aria-hidden="true" /><span>GROW TOGETHER</span></div>
                </div>

                <section id="training" className="sg-section sg-training" aria-labelledby="training-heading">
                    <div className="sg-section-heading">
                        <div><p className="sg-eyebrow sg-eyebrow-red">FIND YOUR STRONG</p><h2 id="training-heading">Different goals.<br />Same starting point.</h2></div>
                        <p className="sg-section-intro">A stronger body. A clearer mind. A little more confidence.<br className="sg-desktop-break" /> Whatever brings you here, make it your own.</p>
                    </div>
                    <div className="sg-training-grid">
                        {trainingOptions.map(({ number, icon, title, description, link, label }) => (
                            <article className="sg-training-card" key={number}>
                                <div className="sg-training-card-top">{icon}<span>{number}</span></div>
                                <h3>{title}</h3><p>{description}</p>
                                <Link to={link}>{label}<ArrowUpRight size={18} aria-hidden="true" /></Link>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="sg-experience" aria-labelledby="experience-heading">
                    <div className="sg-experience-photo">
                        <img src={coachingImage} alt="A coach supporting an athlete during a strength-training session" loading="lazy" width="1536" height="1024" />
                        <div className="sg-photo-caption"><span>ONE REP AT A TIME.</span><MoveUpRight size={28} strokeWidth={1.3} aria-hidden="true" /></div>
                    </div>
                    <div className="sg-experience-copy">
                        <p className="sg-eyebrow sg-eyebrow-red">THE SALAM GYM WAY</p>
                        <h2>Big goals.<br />Human support.</h2>
                        <p className="sg-experience-description">Fitness isn’t one size fits all. Find a space to work on yourself, people to learn from, and a routine you’ll want to come back to.</p>
                        <ul>
                            <li><Check size={17} aria-hidden="true" /><span>Space for beginners and experienced athletes</span></li>
                            <li><Check size={17} aria-hidden="true" /><span>Coaching that starts with your personal goals</span></li>
                            <li><Check size={17} aria-hidden="true" /><span>Bookings and membership, all in one place</span></li>
                        </ul>
                        <Link to="/trainers" className="sg-button sg-button-dark">Find your trainer<ArrowUpRight size={18} aria-hidden="true" /></Link>
                    </div>
                </section>

                <section className="sg-section sg-trainers" aria-labelledby="trainers-heading">
                    <div className="sg-section-heading">
                        <div><p className="sg-eyebrow sg-eyebrow-red">IN YOUR CORNER</p><h2 id="trainers-heading">Good people.<br />Better progress.</h2></div>
                        <Link to="/trainers" className="sg-text-link">Meet our trainers <ArrowUpRight size={19} aria-hidden="true" /></Link>
                    </div>
                    {loadingCoaches ? (
                        <div className="sg-trainer-loading" role="status"><span className="sg-loading-dot" />Finding your training team…</div>
                    ) : coaches.length > 0 ? (
                        <div className="sg-trainer-grid">{coaches.map(coach => <TrainerCard key={coach.id} coach={coach} />)}</div>
                    ) : (
                        <div className="sg-coach-invitation">
                            <div className="sg-coach-invitation-icon"><Users size={34} strokeWidth={1.3} aria-hidden="true" /></div>
                            <div><h3>Your next chapter deserves a little guidance.</h3><p>{coachError ? 'Trainer profiles are temporarily unavailable. You can still explore the gym or start your membership request.' : 'Meet the team, talk about your goals, and find your starting point. Send a membership request to get connected.'}</p></div>
                            <Link to="/signup" className="sg-text-link">Let’s get started<ArrowUpRight size={19} aria-hidden="true" /></Link>
                        </div>
                    )}
                </section>

                {announcements.length > 0 && (
                    <section className="sg-section sg-updates" aria-labelledby="updates-heading">
                        <div className="sg-section-heading"><div><p className="sg-eyebrow sg-eyebrow-red">AROUND THE CLUB</p><h2 id="updates-heading">Keep in the loop.</h2></div><Sparkles size={30} strokeWidth={1.2} aria-hidden="true" /></div>
                        <div className="sg-updates-grid">{announcements.map(announcement => {
                            const date = new Date(announcement.createdAt);
                            return <article key={announcement.id} className="sg-update-card">
                                <span className="sg-update-label">CLUB UPDATE</span>
                                <h3>{announcement.title}</h3><p>{announcement.content}</p>
                                {announcement.createdAt && !Number.isNaN(date.getTime()) && <time dateTime={date.toISOString()}>{date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time>}
                            </article>;
                        })}</div>
                    </section>
                )}

                <section className="sg-faq-wrap" aria-labelledby="faq-heading">
                    <div className="sg-section sg-faq">
                        <div><p className="sg-eyebrow sg-eyebrow-red">BEFORE YOUR FIRST REP</p><h2 id="faq-heading">A few things<br />you might wonder.</h2><p className="sg-faq-intro">New beginnings come with questions.<br />Let’s make your first step a little easier.</p></div>
                        <div className="sg-faq-list">{questions.map(({ question, answer }, index) => (
                            <div className={`sg-faq-item ${openQuestion === index ? 'is-open' : ''}`} key={question}>
                                <h3><button type="button" id={`faq-trigger-${index}`} aria-expanded={openQuestion === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenQuestion(openQuestion === index ? null : index)}>{question}<ChevronDown size={18} aria-hidden="true" /></button></h3>
                                <div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-trigger-${index}`} hidden={openQuestion !== index}><p>{answer}</p></div>
                            </div>
                        ))}</div>
                    </div>
                </section>

                <section className="sg-join" aria-labelledby="join-heading">
                    <div className="sg-join-inner"><div><p className="sg-eyebrow">THE BEST TIME TO START? TODAY.</p><h2 id="join-heading">Make room for<br />a stronger you.</h2></div><div><p>You don’t have to have it all figured out.<br />You just have to take the first step.</p><Link to="/signup" className="sg-button sg-button-white">Join the club<ArrowUpRight size={20} aria-hidden="true" /></Link></div></div>
                </section>
                <section id="location" className="sg-section sg-location" aria-labelledby="location-heading">
                    <div className="sg-location-copy">
                        <p className="sg-eyebrow sg-eyebrow-red">COME SAY SALAM</p>
                        <h2 id="location-heading">See you<br />at the gym.</h2>
                        <p className="sg-location-intro">Your next chapter starts close to home. Come meet the community and find your place at Salam Gym.</p>
                        <div className="sg-location-address">
                            <span className="sg-location-pin"><MapPin size={23} strokeWidth={1.6} aria-hidden="true" /></span>
                            <div><h3>Ouled Zmam</h3><p>Fkih Ben Saleh, Morocco</p></div>
                        </div>
                        <a href="https://www.google.com/maps/dir/?api=1&destination=Ouled+Zmam+Morocco" target="_blank" rel="noreferrer" className="sg-button sg-button-dark">Get directions<ArrowRight size={18} aria-hidden="true" /></a>
                        <p className="sg-location-note">The map shows the Ouled Zmam area. <a href="https://www.facebook.com/simo.jumtek" target="_blank" rel="noreferrer">Contact us</a> for the exact gym entrance before your first visit.</p>
                    </div>
                    <LocationMap />
                </section>
            </main>
            <Footer />
        </div>
    );
}
