import { PlacesIcon, EventsIcon, WeatherIcon, HotelIcon, EmergencyIcon } from '@/components/ui/TravelIcons';
import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const TravelGlobe = lazy(() => import('./TravelGlobe'));

const stops = [
    ['Attractions', '/places', PlacesIcon, 'left-[2%] top-[19%]'],
    ['Events', '/events', EventsIcon, 'right-[3%] top-[13%]'],
    ['Hotels', '/hotels', HotelIcon, 'left-0 top-[64%]'],
    ['Weather', '/weather', WeatherIcon, 'right-0 top-[51%]'],
    ['Emergency services', '/emergency', EmergencyIcon, 'right-[9%] bottom-[6%]'],
];

const CATEGORIES = [
    'All', 'ATTRACTION', 'HISTORICAL', 'RELIGIOUS', 'PARK', 'BEACH',
    'MOUNTAIN', 'TREK', 'MUSEUM', 'RESTAURANT', 'CAFE',
];

export default function HeroSection() {
    const navigate = useNavigate();
    const [destination, setDestination] = useState('');
    const [category, setCategory] = useState('All');
    const [date, setDate] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (destination) params.set('q', destination);
        if (category && category !== 'All') params.set('category', category);
        navigate(`/places?${params.toString()}`);
    };

    return (
        <section className="atlas-hero">
            <div className="atlas-wrap grid items-center gap-7 lg:grid-cols-[0.94fr_1.06fr]">
                <div>
                    <h1>Plan your trip across India</h1>
                    <p className="mt-3 max-w-md text-muted-foreground">
                        Find places to visit, see what’s on and choose a stay close to your next stop.
                    </p>
                    <form onSubmit={handleSearch} className="trip-search">
                        <label className="col-span-2">
                            Destination
                            <input placeholder="City or attraction" value={destination}
                                onChange={e => setDestination(e.target.value)} />
                        </label>
                        <label>
                            Category
                            <select value={category} onChange={e => setCategory(e.target.value)}>
                                {CATEGORIES.map(c => <option key={c} value={c}>
                                    {c === 'All' ? 'All categories' : c[0] + c.slice(1).replaceAll('_', ' ').toLowerCase()}
                                </option>)}
                            </select>
                        </label>
                        <label>
                            Travel date
                            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
                        </label>
                        <div className="col-span-2 mt-2 flex flex-wrap items-center gap-3">
                            <button type="submit" className="atlas-primary">Find places</button>
                            <Link className="atlas-secondary" to="/map">Open map</Link>
                        </div>
                    </form>
                </div>
                <nav aria-label="Explore travel services" className="atlas-preview">
                    <Suspense fallback={null}><TravelGlobe /></Suspense>
                    {stops.map(([label, path, Icon, placement]) => (
                        <Link key={path} to={path} className={`atlas-stop ${placement}`}>
                            <Icon size={17} aria-hidden="true" />{label}
                        </Link>
                    ))}
                </nav>
            </div>
        </section>
    );
}
