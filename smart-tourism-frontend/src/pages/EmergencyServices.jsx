import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Phone, MapPin, AlertTriangle, Hospital, Shield, Flame,
    Droplet, Ambulance, AlertCircle, Search, Radio, Clock, Siren, Navigation
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';
import MapView from '@/components/map/MapView';

const SERVICE_META = {
    HOSPITAL: { Icon: Hospital, color: '#ef4444', bg: '#fef2f2', border: '#fecaca', label: 'Hospital' },
    POLICE_STATION: { Icon: Shield, color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe', label: 'Police Station' },
    FIRE_STATION: { Icon: Flame, color: '#f97316', bg: '#fff7ed', border: '#fed7aa', label: 'Fire Station' },
    AMBULANCE: { Icon: Ambulance, color: '#10b981', bg: '#f0fdf4', border: '#a7f3d0', label: 'Ambulance' },
    PHARMACY: { Icon: AlertCircle, color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe', label: 'Pharmacy' },
    BLOOD_BANK: { Icon: Droplet, color: '#ec4899', bg: '#fdf2f8', border: '#fbcfe8', label: 'Blood Bank' },
};

const getMeta = (cat) => SERVICE_META[cat] || {
    Icon: AlertCircle, color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb', label: cat ?? 'Other'
};

const QUICK_DIAL = [
    { label: 'Police', number: '100', Icon: Shield, color: '#3b82f6' },
    { label: 'Fire', number: '101', Icon: Flame, color: '#f97316' },
    { label: 'Ambulance', number: '102', Icon: Ambulance, color: '#10b981' },
    { label: 'Emergency', number: '112', Icon: Radio, color: '#ef4444' },
];


export default function EmergencyServices() {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [selectedService, setSelectedService] = useState(null);

    useEffect(() => { fetchServices(); }, []);

    const fetchServices = async () => {
        try {
            setLoading(true); setError(null);
            const res = await axios.get(apiEndpoints.GET_ALL_EMERGENCY);
            const data = res.data;
            const list = Array.isArray(data) ? data : (data?.content || []);
            setServices(list);
            if (list.length > 0) setSelectedService(list[0]);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load emergency services');
            toast.error('Failed to load emergency services');
        } finally { setLoading(false); }
    };

    const categories = ['ALL', ...new Set(services.map(s => s.category).filter(Boolean))];

    const filtered = services.filter(s => {
        const matchCat = activeFilter === 'ALL' || s.category === activeFilter;
        const matchSearch = !search ||
            (s.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.city || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.address || '').toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    const mapMarkers = filtered
        .filter(s => s.latitude && s.longitude)
        .map(s => ({
            id: s.id,
            latitude: parseFloat(s.latitude),
            longitude: parseFloat(s.longitude),
            name: getMeta(s.category).label,
            type: 'EMERGENCY',
            category: s.category,
        }));

    const mapCenter = selectedService?.latitude
        ? { lat: parseFloat(selectedService.latitude), lng: parseFloat(selectedService.longitude) }
        : { lat: 28.6139, lng: 77.2090 };

    const handleNavigate = (service) => {
        navigate('/map', {
            state: {
                destination: {
                    lat: parseFloat(service.latitude),
                    lng: parseFloat(service.longitude),
                    location: service.name || getMeta(service.category).label,
                }
            }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Mono:wght@400;500&display=swap');
                .em-card { transition: box-shadow 0.18s ease, transform 0.18s ease; }
                .em-card:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,0.07); }
                .em-card.selected { box-shadow: 0 0 0 2px #ef4444; }
                .filter-pill { transition: all 0.15s ease; cursor: pointer; border: none; }
                .qdial { transition: opacity 0.15s ease; text-decoration: none; }
                .qdial:hover { opacity: 0.8; }
                ::-webkit-scrollbar { width: 4px; }
                ::-webkit-scrollbar-track { background: #f1f5f9; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
            `}</style>

            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl p-2.5 bg-red-50">
                                <Siren className="w-6 h-6 text-red-500" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 leading-tight">Emergency Services</h1>
                                <p className="text-xs text-gray-400 mt-0.5">Quick access to emergency contacts near you</p>
                            </div>
                        </div>

                        {/* Quick-dial */}
                        <div className="flex gap-2 flex-wrap">
                            {QUICK_DIAL.map(({ label, number, Icon, color }) => (
                                <a
                                    key={number}
                                    href={`tel:${number}`}
                                    className="qdial flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
                                    style={{
                                        background: `${color}12`,
                                        border: `1.5px solid ${color}35`,
                                        color,
                                    }}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.78rem' }}>{number}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/*  Alert banner  */}
            <div className="bg-amber-50 border-b border-amber-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <p className="text-sm text-amber-800">
                        <span className="font-semibold">In an emergency?</span>{' '}
                        Call <span className="font-bold font-mono">112</span> — India's universal emergency number, available 24/7.
                    </p>
                </div>
            </div>

            {/*  Main layout  */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
                <div className="flex gap-5" style={{ height: 'calc(100vh - 164px)', minHeight: 560 }}>

                    {/* Left panel  */}
                    <div className="flex flex-col gap-3" style={{ width: 370, minWidth: 300, flexShrink: 0 }}>

                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by name, city…"
                                className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-red-300 focus:ring-2 focus:ring-red-50 transition"
                                style={{ fontFamily: "'DM Sans', sans-serif" }}
                            />
                        </div>

                        {/* Filters */}
                        <div className="flex gap-1.5 flex-wrap">
                            {categories.map(cat => {
                                const isActive = activeFilter === cat;
                                const accentColor = cat !== 'ALL' ? getMeta(cat).color : '#ef4444';
                                return (
                                    <button
                                        key={cat}
                                        onClick={() => setActiveFilter(cat)}
                                        className="filter-pill px-3 py-1 rounded-full text-xs font-semibold"
                                        style={{
                                            background: isActive ? accentColor : '#fff',
                                            border: `1.5px solid ${isActive ? accentColor : '#e5e7eb'}`,
                                            color: isActive ? '#fff' : '#6b7280',
                                        }}
                                    >
                                        {cat === 'ALL' ? 'All' : getMeta(cat).label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Count */}
                        <p className="text-xs text-gray-400" style={{ fontFamily: "'DM Mono', monospace" }}>
                            {filtered.length} service{filtered.length !== 1 ? 's' : ''}
                        </p>

                        {/* Service list */}
                        <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-0.5">
                            {loading ? (
                                [...Array(4)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4">
                                        <Skeleton className="h-4 w-1/2 mb-3 bg-gray-100" />
                                        <Skeleton className="h-3 w-1/3 bg-gray-100" />
                                    </div>
                                ))
                            ) : error ? (
                                <div className="text-center py-10">
                                    <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-red-400" />
                                    <p className="text-sm text-gray-500 mb-3">{error}</p>
                                    <Button onClick={fetchServices} className="bg-red-500 hover:bg-red-600 text-white rounded-xl" size="sm">
                                        Retry
                                    </Button>
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="text-center py-10">
                                    <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                                    <p className="text-sm text-gray-400">No services found</p>
                                </div>
                            ) : (
                                filtered.map(service => {
                                    const { Icon, color, bg, border, label } = getMeta(service.category);
                                    const isSelected = selectedService?.id === service.id;
                                    return (
                                        <div
                                            key={service.id}
                                            className={`em-card bg-white rounded-2xl border cursor-pointer p-4 ${isSelected ? 'selected border-transparent' : 'border-gray-100'}`}
                                            onClick={() => setSelectedService(service)}
                                        >
                                            <div className="flex items-start gap-3">
                                                {/* Category icon */}
                                                <div
                                                    className="rounded-xl flex-shrink-0 flex items-center justify-center"
                                                    style={{ background: bg, border: `1.5px solid ${border}`, width: 40, height: 40 }}
                                                >
                                                    <Icon className="w-5 h-5" style={{ color }} />
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2 mb-0.5">
                                                        <p className="text-sm font-semibold text-gray-800 leading-tight truncate">
                                                            {service.name || label}
                                                        </p>
                                                        <span
                                                            className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                                                            style={{ background: bg, color, border: `1px solid ${border}` }}
                                                        >
                                                            {label}
                                                        </span>
                                                    </div>

                                                    {(service.phone || service.contactNumber) && (
                                                        <a
                                                            href={`tel:${service.phone || service.contactNumber}`}
                                                            onClick={e => e.stopPropagation()}
                                                            className="text-blue-600 font-semibold hover:underline block"
                                                            style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.88rem' }}
                                                        >
                                                            {service.phone || service.contactNumber}
                                                        </a>
                                                    )}

                                                    {(service.city || service.address) && (
                                                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                                                            <MapPin className="w-3 h-3 inline mr-0.5 -mt-px" />
                                                            {[service.city, service.address].filter(Boolean).join(' · ')}
                                                        </p>
                                                    )}

                                                    <div className="flex gap-2 mt-3">
                                                        <a
                                                            href={`tel:${service.phone || service.contactNumber}`}
                                                            onClick={e => e.stopPropagation()}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                                                            style={{ background: '#ef4444', textDecoration: 'none' }}
                                                        >
                                                            <Phone className="w-3 h-3" /> Call Now
                                                        </a>
                                                        {service.latitude && service.longitude && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-7 px-3 text-xs text-white bg-teal-600 hover:bg-teal-700 border-none rounded-lg gap-1.5"
                                                                onClick={(e) => { e.stopPropagation(); handleNavigate(service); }}
                                                            >
                                                                <Navigation className="w-3 h-3" /> Navigate
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Right panel: Map + detail */}
                    <div className="flex-1 flex flex-col gap-3 min-w-0">

                        {/* Map */}
                        <div className="flex-1 rounded-2xl overflow-hidden border border-gray-200 shadow-sm" style={{ minHeight: 300 }}>
                            <MapView
                                markers={mapMarkers}
                                center={mapCenter}
                                zoom={selectedService?.latitude ? 14 : 11}
                                height="100%"
                                showInfoWindows={true}
                                onMarkerClick={(marker) => {
                                    const found = services.find(s => s.id === marker.id);
                                    if (found) setSelectedService(found);
                                }}
                            />
                        </div>

                        {/* Selected service detail strip */}
                        {selectedService && (() => {
                            const { Icon, color, bg, border, label } = getMeta(selectedService.category);
                            return (
                                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4 flex flex-wrap items-center gap-4">

                                    <div className="flex items-center gap-3">
                                        <div
                                            className="rounded-xl flex items-center justify-center flex-shrink-0"
                                            style={{ background: bg, border: `1.5px solid ${border}`, width: 44, height: 44 }}
                                        >
                                            <Icon className="w-5 h-5" style={{ color }} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm leading-tight">
                                                {selectedService.name || label}
                                            </p>
                                            <p className="text-xs text-gray-400">{label}</p>
                                        </div>
                                    </div>

                                    <div className="w-px h-8 bg-gray-200 flex-shrink-0" />

                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Emergency Number</p>
                                        <a
                                            href={`tel:${selectedService.phone || selectedService.contactNumber}`}
                                            className="text-blue-600 hover:underline font-bold"
                                            style={{ fontFamily: "'DM Mono', monospace", fontSize: '1.05rem' }}
                                        >
                                            {selectedService.phone || selectedService.contactNumber || '—'}
                                        </a>
                                    </div>

                                    {selectedService.city && (
                                        <>
                                            <div className="w-px h-8 bg-gray-200 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">City</p>
                                                <p className="text-sm font-semibold text-gray-700">{selectedService.city}</p>
                                            </div>
                                        </>
                                    )}

                                    {selectedService.isAvailable24x7 && (
                                        <>
                                            <div className="w-px h-8 bg-gray-200 flex-shrink-0" />
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-4 h-4 text-emerald-500" />
                                                <span className="text-sm font-semibold text-emerald-600">24 × 7</span>
                                            </div>
                                        </>
                                    )}

                                    {/* CTAs */}
                                    <div className="flex gap-2 ml-auto">
                                        <a
                                            href={`tel:${selectedService.phone || selectedService.contactNumber}`}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                                            style={{ background: '#ef4444', textDecoration: 'none' }}
                                        >
                                            <Phone className="w-4 h-4" /> Call Now
                                        </a>
                                        {selectedService.latitude && selectedService.longitude && (
                                            <Button
                                                variant="outline"
                                                className="text-white bg-teal-600 hover:bg-teal-700 border-none gap-2 rounded-xl"
                                                onClick={() => handleNavigate(selectedService)}
                                            >
                                                <Navigation className="w-4 h-4" /> Navigate
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
}