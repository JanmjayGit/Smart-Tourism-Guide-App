import { Link } from 'react-router-dom';
import { MapPin, Globe, Mail, Phone, Twitter, Instagram, Facebook } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons';

export default function Footer() {
    return (
        <footer className="bg-paper text-foreground border-t">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-7">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

                    {/* Brand */}
                    <div>
                        <h2 className="text-2xl font-bold mb-3" >
                            Vay<span className="text-foreground">Go</span>
                        </h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Discover amazing destinations, plan unforgettable trips, and explore the world with confidence.
                        </p>
                        <div className="flex items-center gap-3 mt-5">
                            <a href="#" className="w-9 h-9 rounded-full bg-secondary hover:bg-[#eea022] flex items-center justify-center transition-colors">
                                <FontAwesomeIcon icon={faXTwitter} className='w-4 h-4' />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full bg-secondary hover:bg-[#eea022] flex items-center justify-center transition-colors">
                                <Instagram className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full bg-secondary hover:bg-[#eea022] flex items-center justify-center transition-colors">
                                <Facebook className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="font-bold text-sm  text-foreground mb-4">Explore</h3>
                        <ul className="space-y-2.5">
                            {[
                                { label: 'Places', path: '/places' },
                                { label: 'Events', path: '/events' },
                                { label: 'Hotels', path: '/hotels' },
                                { label: 'Favorites', path: '/favorites' },
                                { label: 'Map', path: '/map' },
                                { label: 'Weather', path: '/weather' },
                            ].map(link => (
                                <li key={link.path}>
                                    <Link to={link.path} className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Safety */}
                    <div>
                        <h3 className="font-bold text-sm  text-foreground mb-4">Safety</h3>
                        <ul className="space-y-2.5">
                            {[
                                { label: 'Emergency Services', path: '/emergency' },
                                { label: 'Travel Alerts', path: '/weather' },
                                { label: 'Safe Travel Tips', path: '#' },
                                { label: 'Contact Authorities', path: '#' },
                            ].map(link => (
                                <li key={link.label}>
                                    <Link to={link.path} className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-bold text-sm  text-foreground mb-4">Contact</h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-3 text-muted-foreground text-sm">
                                <MapPin className="w-4 h-4 text-foreground shrink-0" /> Punjab, India
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground text-sm">
                                <Mail className="w-4 h-4 text-foreground shrink-0" /> support@vaygo.in
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground text-sm">
                                <Phone className="w-4 h-4 text-foreground shrink-0" /> +91 98765 43210
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground text-sm">
                                <Globe className="w-4 h-4 text-foreground shrink-0" /> www.vaygo.in
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-muted-foreground text-md">© {new Date().getFullYear()} VayGo. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-muted-foreground hover:text-muted-foreground text-md transition-colors">Privacy Policy</a>
                        <a href="#" className="text-muted-foreground hover:text-muted-foreground text-md transition-colors">Terms of Use</a>
                        <a href="#" className="text-muted-foreground hover:text-muted-foreground text-md transition-colors">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
