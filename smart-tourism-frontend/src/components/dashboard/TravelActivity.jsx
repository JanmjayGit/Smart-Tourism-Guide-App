import { HotelIcon, ContributionsIcon } from '@/components/ui/TravelIcons';
import { deriveStatus } from '@/util/bookingStatus';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';

const submissions = [
    ['Places', apiEndpoints.MY_PLACES],
    ['Events', apiEndpoints.MY_EVENTS],
    ['Hotels', apiEndpoints.MY_HOTELS],
];

function useAccountList(url) {
    const token = localStorage.getItem('token');
    const [result, setResult] = useState(null);
    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();
        axios.get(url, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
        }).then(({ data }) => {
            if (!controller.signal.aborted) setResult({ token, items: data.content ?? data });
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ token, items: null });
        });
        return () => controller.abort();
    }, [url, token]);
    if (!token) return null;
    return result?.token === token ? result.items : undefined;
}

function ContributionCount({ label, url }) {
    const items = useAccountList(url);
    return (
        <div className="flex flex-col-reverse px-3 first:pl-0 sm:px-6">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums text-foreground">{items === null ? 'N/A' : items?.length ?? '…'}</dd>
        </div>
    );
}

function formatDate(value) {
    if (!value) return '—';
    const date = Array.isArray(value)
        ? new Date(value[0], value[1] - 1, value[2])
        : new Date(value.slice(0, 10) + 'T00:00:00');
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const action = 'rounded-lg bg-secondary px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary';
const panel = 'rounded-lg bg-paper p-5 sm:p-6 border';

export default function TravelActivity() {
    const bookings = useAccountList(apiEndpoints.GET_MY_BOOKINGS);
    const stays = bookings?.filter(b => b.bookingStatus !== 'CANCELLED');
    return (
        <div className="grid min-w-0 gap-5 text-slate-800">
            <section className={panel}>
                <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-bold"><HotelIcon className="hidden shrink-0 sm:block" />Hotel Bookings</h2>
                    <Link className={action} to="/my-bookings">View all</Link>
                </div>
                <div className="mt-4 grid min-h-24 content-center gap-3 text-sm text-slate-600">
                    {bookings === undefined ? 'Loading bookings…' : bookings === null ? 'Could not load bookings.' :
                        !stays.length ? <p>No hotel bookings yet. <Link className="font-semibold text-foreground" to="/hotels">Explore hotels</Link></p> :
                        stays.slice(0, 2).map(b => (
                            <Link key={b.id} to="/my-bookings" className="flex items-center gap-3 hover:text-foreground">
                                {b.hotelImageUrl && <img className="size-12 rounded-xl object-cover" src={b.hotelImageUrl} alt="" />}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-slate-900">{b.hotelName}</p>
                                    <p className="text-xs">{formatDate(b.checkIn)} – {formatDate(b.checkOut)}</p>
                                </div>
                                <span className="text-xs capitalize">{deriveStatus(b)?.toLowerCase()}</span>
                            </Link>
                        ))}
                </div>
            </section>
            <section className={panel}>
                <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-bold"><ContributionsIcon className="hidden shrink-0 sm:block" />My Contributions</h2>
                    <Link className={action} to="/profile#contributions">Manage</Link>
                </div>
                <dl className="mt-5 grid grid-cols-3 divide-x divide-slate-200">
                    {submissions.map(([label, url]) => <ContributionCount key={label} label={label} url={url} />)}
                </dl>
            </section>
        </div>
    );
}
