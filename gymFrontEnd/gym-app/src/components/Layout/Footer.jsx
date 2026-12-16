import { Link } from 'react-router-dom';
import { Facebook, Instagram } from 'lucide-react';
import logo from '../../assets/Logo.png';
import './public-layout.css';

export default function Footer() {
    return (
        <footer className="sg-footer">
            <div className="sg-footer-inner">
                <div className="sg-footer-top">
                    <div>
                        <Link to="/" className="sg-brand" aria-label="Salam Gym home">
                            <img src={logo} alt="" width="49" height="49" />
                            <span className="sg-wordmark">SALAM<span>GYM</span><small>STRONGER TOGETHER</small></span>
                        </Link>
                        <p className="sg-footer-description">Your goals. Your pace. Your community.<br />Find your strong at Salam Gym.</p>
                    </div>
                    <nav className="sg-footer-links" aria-label="Footer navigation">
                        <Link to="/equipment">The gym</Link>
                        <Link to="/trainers">Our trainers</Link>
                        <Link to="/shop">Shop</Link>
                        <a href="/#location">Find us</a>
                        <Link to="/signup">Become a member</Link>
                    </nav>
                </div>
                <div className="sg-footer-bottom">
                    <p>© {new Date().getFullYear()} Salam Gym. All rights reserved.</p>
                    <p>Ouled Zmam, Morocco</p>
                    <div className="sg-footer-socials">
                        <a href="https://www.facebook.com/simo.jumtek" target="_blank" rel="noreferrer" aria-label="Salam Gym on Facebook"><Facebook size={16} /></a>
                        <a href="https://www.instagram.com/simofabyano/" target="_blank" rel="noreferrer" aria-label="Salam Gym on Instagram"><Instagram size={16} /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
