import { useState, useEffect, useEffectEvent, useMemo } from 'react';
import { Search, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';
import HotelCard from '@/components/hotel-details/HotelCard';
import { useDebounce } from '@/hooks/useDebounce';

const HOTEL_TYPES = ['ALL', 'LUXURY', 'BOUTIQUE', 'BUDGET', 'RESORT', 'HOSTEL'];

function HotelSkeleton() {
    return (
        <div className="space-y-3">
            <Skeleton className="aspect-4/3 w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4 rounded-xl" />
            <Skeleton className="h-3 w-1/2 rounded-xl" />
            <Skeleton className="h-4 w-1/3 rounded-xl" />
        </div>
    );
}

export default function Hotels() {
    const [rawHotels, setRawHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [search, setSearch] = useState('');
    const [draftSearch, setDraftSearch] = useState('');

    const [showFilters, setShowFilters] = useState(false);

    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minRating, setMinRating] = useState('');

    const [selectedType, setSelectedType] = useState('ALL');

    const debouncedSearch = useDebounce(search, 400);
    const debouncedMinPrice = useDebounce(minPrice, 400);
    const debouncedMaxPrice = useDebounce(maxPrice, 400);
    const debouncedRating = useDebounce(minRating, 400);

    const hotels = useMemo(() => {
        if (selectedType === 'ALL') return rawHotels;

        return rawHotels.filter(h => {
            const p = Number(h.pricePerNight ?? 0);

            switch (selectedType) {
                case 'LUXURY': return p >= 8000;
                case 'BOUTIQUE': return p >= 4000 && p < 8000;
                case 'BUDGET': return p >= 1500 && p < 4000;
                case 'HOSTEL': return p < 1500;
                case 'RESORT': return p >= 10000 || h.amenities?.includes('Pool');
                default: return true;
            }
        });
    }, [rawHotels, selectedType]);

    const fetchHotels = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = { page: 0, size: 48 };

            if (debouncedSearch?.trim()) params.city = debouncedSearch.trim();
            if (debouncedMinPrice) params.minPrice = debouncedMinPrice;
            if (debouncedMaxPrice) params.maxPrice = debouncedMaxPrice;
            if (debouncedRating) params.minRating = debouncedRating;

            const res = await axios.get(apiEndpoints.SEARCH_HOTELS, { params });
            setRawHotels(res.data?.content || res.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load hotels');
            setRawHotels([]);
        } finally {
            setLoading(false);
        }
    };

    const onLoad = useEffectEvent(fetchHotels);
    useEffect(() => {
        onLoad();
    }, [debouncedSearch, debouncedMinPrice, debouncedMaxPrice, debouncedRating]);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(draftSearch);
    };

    const clearFilters = () => {
        setMinPrice('');
        setMaxPrice('');
        setMinRating('');
        setSelectedType('ALL');
        setSearch('');
        setDraftSearch('');
    };

    const activeFilterCount = [minPrice, maxPrice, minRating].filter(Boolean).length;

    return (
        <div className="min-h-screen bg-background">

            {/* HERO */}
            <div className="atlas-wrap py-7">
                <div className="max-w-4xl">

                    <h1 className="text-foreground">
                        Hotels & Stays
                    </h1>

                    <p className="text-gray-500 mt-3 mb-8">
                        Search by city and compare room prices, ratings and availability.
                    </p>

                    {/* SEARCH */}
                    <form
                        onSubmit={handleSearch}
                        className="flex items-center gap-2 bg-card rounded-lg border p-3"
                    >
                        <Search className="hidden sm:block text-gray-400 w-4 h-4" />

                        <input
                            value={draftSearch}
                            onChange={(e) => setDraftSearch(e.target.value)}
                            placeholder="Search city"
                            className="min-w-0 flex-1 px-1 sm:px-4 py-2 outline-none bg-transparent"
                        />

                        <Button className="rounded-xl bg-primary hover:bg-[#eea022] text-primary-foreground">
                            Search
                        </Button>

                        {/* FILTER BUTTON */}
                        <button
                            type="button"
                            aria-label="Filters" aria-expanded={showFilters}
                            onClick={() => setShowFilters(prev => !prev)}
                            className={`
                                shrink-0 h-10 w-10 flex items-center justify-center rounded-xl transition
                                ${showFilters
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}
                            `}
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                        </button>
                    </form>

                    {/*  FILTER PANEL */}
                    {showFilters && (
                        <div className="mt-6">
                            <div className="bg-white border rounded-lg shadow-sm p-4 flex gap-3 flex-wrap justify-center">

                                <input
                                    type="number"
                                    placeholder="Min ₹"
                                    value={minPrice}
                                    onChange={e => setMinPrice(e.target.value)}
                                    className="px-3 py-2 bg-gray-100 rounded-lg"
                                />

                                <input
                                    type="number"
                                    placeholder="Max ₹"
                                    value={maxPrice}
                                    onChange={e => setMaxPrice(e.target.value)}
                                    className="px-3 py-2 bg-gray-100 rounded-lg"
                                />

                                <select
                                    value={minRating}
                                    onChange={e => setMinRating(e.target.value)}
                                    className="px-3 py-2 bg-gray-100 rounded-lg"
                                >
                                    <option value="">Any rating</option>
                                    <option value="3">★ 3+</option>
                                    <option value="4">★ 4+</option>
                                    <option value="4.5">★ 4.5+</option>
                                </select>

                                {activeFilterCount > 0 && (
                                    <button onClick={clearFilters} className="text-red-500">
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* HOTEL TYPES */}
                    <div className="mt-4 flex flex-wrap gap-2">
                        {HOTEL_TYPES.map(type => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type)}
                                className={`
                                    px-4 py-2 rounded-xl text-sm font-semibold border capitalize
                                    ${selectedType === type
                                        ? 'bg-primary border-[#b17816] text-primary-foreground'
                                        : 'bg-white text-gray-600 hover:border-gray-400'}
                                `}
                            >
                                {type === 'ALL'
                                    ? 'All Hotels'
                                    : type.toLowerCase()}
                            </button>
                        ))}
                    </div>

                </div>
            </div>

            {/* CONTENT */}
            <main className="max-w-7xl mx-auto px-4 py-8">

                {search && (
                    <div className="flex gap-2 mb-4">
                        <Badge>
                            <MapPin className="w-3 h-3" /> {search}
                        </Badge>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                        {Array.from({ length: 12 }).map((_, i) => <HotelSkeleton key={i} />)}
                    </div>
                ) : error ? (
                    <div className="text-center">
                        <p>{error}</p>
                        <Button onClick={fetchHotels}>Retry</Button>
                    </div>
                ) : hotels.length === 0 ? (
                    <div role="status" className="py-12 text-center">
                        <h3 className="font-semibold">No hotels found</h3>
                        <p className="mt-1 text-muted-foreground">Try a different city or hotel type.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                        {hotels.map(h => <HotelCard key={h.id} hotel={h} />)}
                    </div>
                )}

            </main>
        </div>
    );
}