import { Link } from 'react-router-dom';
import { Github, Twitter, Instagram } from 'lucide-react';

const NAV_LINKS = [
    { label: 'Places', href: '/places' },
    { label: 'Events', href: '/events' },
    { label: 'Hotels', href: '/hotels' },
    { label: 'Map', href: '/map' },
    { label: 'Favorites', href: '/favorites' },
    { label: 'Emergency', href: '/emergency' },
    { label: 'Weather', href: '/weather' },
];

const SUPPORT_LINKS = [
    { label: 'Submit a Place', href: '/places/submit' },
    { label: 'Add an Event', href: '/events/submit' },
    { label: 'Request Hotel Listing', href: '/hotels/request' },
    { label: 'Settings', href: '/settings' },
];

export default function LandingFooter() {
    return (
        <footer className="bg-paper text-foreground border-t">
            <div className="max-w-6xl mx-auto px-4 py-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <img src="/vaygo.svg" alt="" width="32" height="32" />
                            <span className="text-xl font-extrabold">VayGo</span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                            Your smart tourism companion for discovering places, events, and hotels across India.
                        </p>
                        {/* Social links */}
                        <div className="flex items-center gap-3">
                            {[
                                { Icon: Github, href: '#' },
                                { Icon: Twitter, href: '#' },
                                { Icon: Instagram, href: '#' },
                            ].map(({ Icon, href }) => (
                                <a
                                    key={href}
                                    href={href}
                                    className="w-9 h-9 rounded-lg bg-secondary hover:bg-white/20 flex items-center justify-center transition-colors"
                                >
                                    <Icon className="w-4 h-4 text-muted-foreground" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="text-foreground font-bold text-sm mb-4 ">Explore</h3>
                        <ul className="space-y-2.5">
                            {NAV_LINKS.map(({ label, href }) => (
                                <li key={href}>
                                    <Link
                                        to={href}
                                        className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Community */}
                    <div>
                        <h3 className="text-foreground font-bold text-sm mb-4 ">Community</h3>
                        <ul className="space-y-2.5">
                            {SUPPORT_LINKS.map(({ label, href }) => (
                                <li key={href}>
                                    <Link
                                        to={href}
                                        className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Account */}
                    <div>
                        <h3 className="text-foreground font-bold text-sm mb-4 ">Account</h3>
                        <ul className="space-y-2.5">
                            {[
                                { label: 'Login', href: '/login' },
                                { label: 'Register', href: '/register' },
                                { label: 'Profile', href: '/profile' },
                                { label: 'Dashboard', href: '/dashboard' },
                                { label: 'My Bookings', href: '/my-bookings' },
                            ].map(({ label, href }) => (
                                <li key={href}>
                                    <Link
                                        to={href}
                                        className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-muted-foreground text-xs">
                    <p>© 2026 VayGo · Smart Tourism Guide App · All rights reserved.</p>
                    <div className="flex gap-4">
                        <a href="#" className="hover:text-muted-foreground transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-muted-foreground transition-colors">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
