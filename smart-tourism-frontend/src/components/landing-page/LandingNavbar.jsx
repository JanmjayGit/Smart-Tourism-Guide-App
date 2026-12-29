import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Menu, X } from 'lucide-react';

const links = ['Places', 'Events', 'Hotels', 'Weather', 'Emergency', 'Map'];

export default function LandingNavbar() {
    const { user, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const close = () => setMobileOpen(false);
    const signOut = () => {
        logout();
        close();
    };

    return (
        <header className="sticky top-0 z-50 border-b bg-card">
            <div className="atlas-wrap flex min-h-16 flex-wrap items-center justify-between gap-3">
                <Link to="/" className="inline-flex items-center gap-2 text-2xl font-extrabold">
                    <img src="/vaygo.svg" alt="" width="32" height="32" /> VayGo
                </Link>
                <button className="p-2 lg:hidden" aria-label="Toggle menu" aria-expanded={mobileOpen}
                    aria-controls="landing-links" onClick={() => setMobileOpen(!mobileOpen)}>
                    {mobileOpen ? <X /> : <Menu />}
                </button>
                <div id="landing-links" className={`${mobileOpen ? 'flex' : 'hidden'} w-full flex-col gap-4 pb-4 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:pb-0`}>
                    <nav className="flex flex-col lg:mx-auto lg:flex-row">
                        {links.map(label => <Link key={label} to={'/' + label.toLowerCase()} onClick={close}
                            className="rounded-lg px-3 py-2 hover:bg-secondary">{label}</Link>)}
                    </nav>
                    <div className="flex items-center gap-4">
                        {user ? <>
                            <Link className="max-w-36 truncate font-bold" to="/dashboard" onClick={close}>{user.username}</Link>
                            <button className="hover:underline" onClick={signOut}>Log out</button>
                        </> : <>
                            <Link className="font-semibold hover:underline" to="/login" onClick={close}>Sign in</Link>
                            <Link className="atlas-primary" to="/register" onClick={close}>Sign up</Link>
                        </>}
                    </div>
                </div>
            </div>
        </header>
    );
}
