import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function CTASection() {
    const { user } = useAuth();
    return (
        <section className="atlas-section">
            <div className="atlas-wrap flex flex-wrap items-center justify-between gap-7">
                <h2>{user ? 'Your trips and contributions' : 'Keep your plans in one place'}</h2>
                <div className="flex flex-wrap items-center gap-4">
                    {user ? <>
                        <Link to="/dashboard" className="atlas-primary">Dashboard</Link>
                        <Link to="/places/submit">Add place</Link>
                        <Link to="/events/submit">Add event</Link>
                        <Link to="/hotels/request">Add hotel</Link>
                        <Link to="/favorites">Favorites</Link>
                    </> : <>
                        <Link to="/register" className="atlas-primary">Create account</Link>
                        <Link to="/login" className="atlas-secondary">Sign in</Link>
                    </>}
                </div>
            </div>
        </section>
    );
}
