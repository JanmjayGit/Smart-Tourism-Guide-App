import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import FeaturedBanner from '@/components/events/FeaturedBanner';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';
import EventCard from '@/components/cards/EventCard';

const CATEGORIES = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'FESTIVAL', label: 'Festival' },
    { value: 'CULTURAL', label: 'Cultural' },
    { value: 'EXHIBITION', label: 'Exhibition' },
    { value: 'CONCERT', label: 'Concert' },
    { value: 'SPORTS', label: 'Sports' },
    { value: 'RELIGIOUS', label: 'Religious' },
    { value: 'WORKSHOP', label: 'Workshop' },
    { value: 'FOOD', label: 'Food' },
    { value: 'ART', label: 'Art' },
    { value: 'WELLNESS', label: 'Wellness' },
    { value: 'SPIRITUAL', label: 'Spiritual' },
    { value: 'BUSINESS', label: 'Business' },
    { value: 'TECH', label: 'Tech' },
    { value: 'TREKKING', label: 'Trekking' },
    { value: 'OTHER', label: 'Other' },
];

const TIMEFRAMES = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'ongoing', label: 'Ongoing' },
    { value: 'past', label: 'Past' },
];

async function fetchEventPage(endpoint, page, signal) {
    const size = 30;
    try {
        return await axios.get(endpoint, { params: { page, size }, signal });
    } catch (error) {
        // Older servers route /past to /{id}. Only fall back for a missing route.
        const { status, data } = error.response ?? {};
        const idMismatch = data?.message?.includes("parameter 'id'") && data.message.includes('"past"');
        if (endpoint !== apiEndpoints.PAST_EVENTS || (status !== 404 && !idMismatch)) throw error;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const endDate = [yesterday.getFullYear(), yesterday.getMonth() + 1, yesterday.getDate()]
        .map(value => String(value).padStart(2, '0')).join('-');
    const getRange = index => axios.get(apiEndpoints.EVENTS_BY_DATE_RANGE, {
        params: { startDate: '0001-01-01', endDate, page: index, size },
        signal,
    });

    // Date-range results are oldest first. Read pages and their rows backwards.
    const first = await getRange(0);
    const index = Math.max(0, first.data.totalPages - 1 - page);
    const { data } = index === 0 ? first : await getRange(index);
    return { data: { content: [...data.content].reverse(), last: index === 0 } };
}

export default function Events() {
    const [request, setRequest] = useState({ activeTab: 'upcoming', page: 0 });
    const { activeTab, page } = request;
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [hasMore, setHasMore] = useState(false);

    const loadEvents = (tab, nextPage) => {
        setLoading(true);
        setError(null);
        if (nextPage === 0) setEvents([]);
        setRequest({ activeTab: tab, page: nextPage });
    };

    useEffect(() => {
        const controller = new AbortController();
        const endpoint = {
            upcoming: apiEndpoints.UPCOMING_EVENTS,
            ongoing: apiEndpoints.CURRENT_EVENTS,
            past: apiEndpoints.PAST_EVENTS,
        }[request.activeTab];

        fetchEventPage(endpoint, request.page, controller.signal)
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                const results = data.content ?? data;
                setEvents(previous => request.page === 0 ? results : [...previous, ...results]);
                setHasMore(data.last === false);
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(err.response?.data?.message || 'Failed to fetch events');
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [request]);

    const filteredEvents = events.filter((event) => {
        const matchesCategory =
            selectedCategory === 'ALL' || event.category === selectedCategory;

        const q = searchQuery.toLowerCase();
        const matchesSearch =
            !searchQuery ||
            event.name?.toLowerCase().includes(q) ||
            event.city?.toLowerCase().includes(q) ||
            event.category?.toLowerCase().includes(q);

        return matchesCategory && matchesSearch;
    });

    const featured = filteredEvents[0] ?? null;
    const gridEvents = filteredEvents.slice(1);

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
                <h1>Events</h1>
                {loading && page === 0 ? (
                    <Skeleton className="mt-7 h-[260px] w-full rounded-lg" />
                ) : !error && featured ? (
                    <section className="mt-7" aria-label="Featured event">
                        <FeaturedBanner event={featured} />
                    </section>
                ) : null}

                {/* Time frame + Search + Filter */}
                <div className="mt-7 rounded-lg border bg-card p-4 sm:p-7">
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="mt-1 text-xl font-semibold text-slate-900">
                                    Search events
                                </h3>
                            </div>

                            <div className="inline-flex max-w-full flex-wrap items-center rounded-lg bg-slate-100 p-1">
                                {TIMEFRAMES.map((t) => (
                                    <button
                                        key={t.value}
                                        onClick={() => loadEvents(t.value, 0)}
                                        className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${activeTab === t.value
                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                            : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                            <div className="relative">
                                <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search events or cities..."
                                    className="h-12 w-full rounded-lg border border-slate-200 bg-paper pl-14 pr-4 text-[15px] text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-primary focus:bg-white"
                                />
                            </div>

                            <div className="relative">
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger className="h-12 w-full rounded-lg border border-slate-200 bg-paper px-5 text-[15px] text-slate-700 shadow-none transition-all focus:border-primary focus:bg-white">
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map((cat) => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>


                {/* All events */}
                <div className="mt-8">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-foreground">All events</h2>
                        {!loading && !error && (
                            <p className="text-sm text-gray-500">{filteredEvents.length} events</p>
                        )}
                    </div>

                    {loading && page === 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="space-y-3">
                                    <Skeleton className="h-44 w-full rounded-lg" />
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="py-20 text-center">
                            <h3 className="mb-2 text-lg font-semibold text-gray-600">
                                Failed to load events
                            </h3>
                            <p className="mb-6 text-gray-500">{error}</p>
                            <Button onClick={() => loadEvents(activeTab, page)} className="bg-primary text-primary-foreground hover:bg-[#eea022]">
                                Try Again
                            </Button>
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="py-20 text-center">
                            <h3 className="text-lg font-semibold text-gray-600">No events found</h3>
                            <p className="mt-1 text-gray-500">
                                {hasMore ? 'Load more events to search further.' : 'Try another search or category.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
                            {gridEvents.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    )}
                    {hasMore && !error && (!loading || page > 0) && (
                        <div className="mt-6 text-center">
                            <Button disabled={loading} onClick={() => loadEvents(activeTab, page + 1)}>
                                {loading ? 'Loading…' : 'Load more events'}
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
