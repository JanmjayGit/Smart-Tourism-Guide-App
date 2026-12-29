import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';
import MapView from '@/components/map/MapView';

const SERVICE_META = {
    HOSPITAL: 'Hospital',
    POLICE_STATION: 'Police Station',
    FIRE_STATION: 'Fire Station',
    AMBULANCE: 'Ambulance',
    PHARMACY: 'Pharmacy',
    BLOOD_BANK: 'Blood Bank',
};

const QUICK_DIAL = [
    ['Police', '100', 'border-border bg-secondary text-foreground'],
    ['Fire', '101', 'border-border bg-secondary text-foreground'],
    ['Ambulance', '102', 'border-border bg-secondary text-foreground'],
    ['Emergency', '112', 'border-red-200 bg-red-50 text-red-800'],
];

function coordinates(service) {
    if (!service) return null;
    const lat = parseFloat(service.latitude);
    const lng = parseFloat(service.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

export default function EmergencyServices() {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [selectedId, setSelectedId] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        axios.get(apiEndpoints.GET_ALL_EMERGENCY, { signal: controller.signal })
            .then(({ data }) => {
                if (!controller.signal.aborted) setServices(Array.isArray(data) ? data : data?.content ?? []);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError('Could not load emergency services.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [attempt]);

    const categories = ['ALL', ...new Set(services.map(s => s.category).filter(Boolean))];

    const filtered = services.filter(s => {
        const matchCat = activeFilter === 'ALL' || s.category === activeFilter;
        const matchSearch = !search ||
            (s.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.city || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.address || '').toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    const mapMarkers = filtered.flatMap(service => {
        const point = coordinates(service);
        return point ? [{ id: service.id, latitude: point.lat, longitude: point.lng, name: service.name }] : [];
    });
    const selected = filtered.find(service => service.id === selectedId) ?? filtered[0];
    const center = coordinates(selected) ?? coordinates(mapMarkers[0]);

    const handleNavigate = (service) => {
        navigate('/map', {
            state: {
                destination: {
                    lat: parseFloat(service.latitude),
                    lng: parseFloat(service.longitude),
                    location: service.name || SERVICE_META[service.category],
                }
            }
        });
    };

    return (
        <main className="min-h-screen bg-background pb-6 text-slate-900">
            <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight">Emergency Services</h1>
                    <p className="mt-1 text-sm text-slate-600">Quick access to emergency contacts near you</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                    {QUICK_DIAL.map(([label, number, color]) => (
                        <a key={number} href={`tel:${number}`} className={`rounded-lg border px-3 py-2 text-center text-sm font-medium hover:underline ${color}`}>
                            {label} {number}
                        </a>
                    ))}
                </div>
            </header>
            <div className="bg-red-100/60 text-red-800">
                <p className="mx-auto max-w-7xl px-4 py-3 text-sm sm:px-6">
                    In an emergency? <a className="font-bold hover:underline" href="tel:112">Call 112</a> — India's universal emergency number, available 24/7.
                </p>
            </div>
            <div className="mx-auto mt-5 grid max-w-7xl gap-5 px-4 sm:px-6 lg:h-[max(560px,calc(100dvh-250px))] lg:grid-cols-2 lg:grid-rows-1">
                <section aria-label="Service directory" className="flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden rounded-lg border bg-card p-4">
                    <input type="search" aria-label="Search services" placeholder="Search by name, city or address"
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-paper px-4 py-2.5 text-sm outline-ring placeholder:text-slate-500" />
                    <div className="flex flex-wrap gap-1.5">
                        {categories.map(category => (
                            <button key={category} aria-pressed={category === activeFilter} onClick={() => setActiveFilter(category)}
                                className={`rounded-lg border px-2.5 py-1.5 text-[13px] font-medium transition-colors ${category === activeFilter
                                    ? 'border-[#b17816] bg-primary text-primary-foreground' : 'border-slate-300 bg-paper hover:border-foreground'}`}>
                                {category === 'ALL' ? 'All' : SERVICE_META[category] ?? category}
                            </button>
                        ))}
                    </div>
                    <p role="status" className="text-sm text-slate-600">
                        {loading ? 'Loading services…' : error || `${filtered.length} ${filtered.length === 1 ? 'service' : 'services'}`}
                    </p>
                    {error && <button className="self-start font-medium text-foreground underline" onClick={() => {
                        setError(null);
                        setLoading(true);
                        setAttempt(value => value + 1);
                    }}>Try again</button>}
                    {!loading && !error && !filtered.length && <p>Try another search or category.</p>}
                    <div className="min-h-0 max-h-[55dvh] space-y-2.5 overflow-y-auto pr-1 lg:max-h-none lg:flex-1">
                        {filtered.map(service => {
                            const label = SERVICE_META[service.category] ?? service.category ?? 'Other';
                            const phone = service.phone || service.contactNumber;
                            return (
                                <article id={`service-${service.id}`} key={service.id} className={`relative rounded-lg border bg-paper p-3.5 hover:border-foreground [overflow-wrap:anywhere] ${selected?.id === service.id ? 'border-foreground' : 'border-slate-200'}`}>
                                    <div className="flex items-start justify-between gap-2">
                                        <button className="text-left font-semibold leading-snug after:absolute after:inset-0 after:rounded-lg"
                                            aria-pressed={selected?.id === service.id} onClick={() => setSelectedId(service.id)}>
                                            {service.name || label}
                                        </button>
                                        <span className="shrink-0 rounded-lg bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">{label}</span>
                                    </div>
                                    <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                        <div className="min-w-0 text-sm">
                                            {phone && <a className="relative font-medium text-foreground underline hover:underline" href={`tel:${phone}`}>{phone}</a>}
                                            {service.isAvailable24x7 && <span className="ml-2 text-xs text-foreground">Open 24/7</span>}
                                            <p className="mt-1 line-clamp-2 text-slate-600">{[service.city, service.address].filter(Boolean).join(' · ')}</p>
                                        </div>
                                        <div className="relative flex flex-wrap shrink-0 gap-2 text-sm font-medium">
                                            {phone && <a href={`tel:${phone}`} className="rounded-xl border border-[#b17816] bg-primary px-3 py-2 text-primary-foreground hover:bg-[#eea022]">Call Now</a>}
                                            {coordinates(service) && <button onClick={() => handleNavigate(service)} className="border border-foreground px-3 py-2 text-foreground hover:bg-secondary">Navigate</button>}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
                <section aria-label="Service map" className="relative isolate h-[clamp(300px,45dvh,520px)] min-w-0 min-h-0 overflow-hidden rounded-lg border bg-card p-3 lg:h-full">
                    <MapView markers={mapMarkers} center={center ?? { lat: 28.6139, lng: 77.2090 }}
                        zoom={center ? 14 : 11} height="100%" onMarkerClick={marker => {
                            setSelectedId(marker.id);
                            document.getElementById(`service-${marker.id}`)?.scrollIntoView({ block: 'nearest' });
                        }} />
                </section>
            </div>
        </main>
    );
}
