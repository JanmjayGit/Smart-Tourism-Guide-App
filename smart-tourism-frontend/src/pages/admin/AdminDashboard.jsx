import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';

const MODULES = [
    { label: 'Manage Places', path: '/admin/places', desc: 'Add, edit & delete tourist places' },
    { label: 'Manage Events', path: '/admin/events', desc: 'Create and manage events' },
    { label: 'Review Moderation', path: '/admin/reviews', desc: 'Moderate user reviews' },
    { label: 'Emergency Services', path: '/admin/emergency', desc: 'Manage emergency contacts' },
    { label: 'Notifications', path: '/admin/notifications', desc: 'Broadcast messages to users' },
    { label: 'User Management', path: '/admin/users', desc: 'View and manage users' },
    { label: 'Manage Hotels', path: '/admin/hotels', desc: 'View and manage hotels' },
];

const STATUS_ITEMS = [
    { label: 'Backend API', status: 'Operational', ok: true },
    { label: 'Database', status: 'Connected', ok: true },
    { label: 'Google Maps', status: 'Connected', ok: true },
    { label: 'WebSocket', status: 'Active', ok: true },
];

export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ places: null, events: null, reviews: null, emergencyServices: null });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        Promise.allSettled([
            axios.get(apiEndpoints.GET_PLACES, { params: { page: 0, size: 1 } }),
            axios.get(apiEndpoints.SEARCH_EVENTS, { params: { page: 0, size: 1 } }),
            axios.get(apiEndpoints.ADMIN_DASHBOARD_COUNTS, {
                headers: { Authorization: `Bearer ${token}` },
            }),
        ]).then(([p, e, dashboard]) => {
            const counts = dashboard.status === 'fulfilled' ? dashboard.value.data : null;
            setStats({
                places: p.status === 'fulfilled' ? (p.value.data?.totalElements ?? '—') : '—',
                events: e.status === 'fulfilled' ? (e.value.data?.totalElements ?? '—') : '—',
                reviews: counts?.reviews ?? '—',
                emergencyServices: counts?.emergencyServices ?? '—',
            });
        }).finally(() => setLoading(false));
    }, []);

    const now = new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const statCards = [
        { label: 'Total Places', value: stats.places },
        { label: 'Total Events', value: stats.events },
        { label: 'Reviews', value: stats.reviews },
        { label: 'Emergency Svcs', value: stats.emergencyServices },
    ];

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                {/* Header */}
                <div className="mb-8 rounded-lg border border-slate-200 bg-white px-6 py-6 shadow-sm sm:px-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <p className="text-xs font-semibold  text-slate-400">
                                Admin Overview
                            </p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                                Hello, {user?.username || 'Admin'}
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">{now}</p>
                        </div>

                        <div className="flex items-center gap-3 self-start rounded-lg border border-border bg-secondary px-4 py-3">
                            <div>
                                <p className="text-sm font-semibold text-foreground">All Systems Online</p>
                                <p className="text-xs text-foreground/80">Everything is running normally</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map(({ label, value }) => (
                        <Card key={label} className="rounded-lg border-slate-200 bg-white py-0 shadow-sm transition-colors hover:border-foreground/40">
                            <CardContent className="space-y-1 p-5">
                                <p className="text-xs font-medium text-slate-400">{label}</p>
                                <p className="text-3xl font-bold tracking-tight text-slate-950">
                                    {loading ? (
                                        <span className="inline-block h-8 w-14 animate-pulse rounded bg-slate-100" />
                                    ) : value}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Main grid */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_0.9fr]">
                    {/* Modules */}
                    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Admin Modules</h2>
                                <p className="mt-1 text-sm text-slate-500">Core areas you manage every day</p>
                            </div>
                            <Badge className="border border-slate-200 bg-secondary px-3 py-1 text-foreground hover:bg-secondary">
                                {MODULES.length} Modules
                            </Badge>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {MODULES.map((mod) => (
                                <button
                                    key={mod.path}
                                    onClick={() => navigate(mod.path)}
                                    className="flex w-full items-center justify-between rounded-lg border border-border bg-secondary p-4 text-left transition-all hover:border-slate-300 hover:bg-white hover:shadow-sm"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-slate-900">{mod.label}</p>
                                        <p className="mt-1 text-xs leading-5 text-slate-500">{mod.desc}</p>
                                    </div>
                                </button>
                            ))}
                        </div>

                    </section>

                    {/* Right column */}
                    <div className="space-y-6">
                        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900">System Status</h2>
                                    <p className="mt-1 text-sm text-slate-500">Service health and integrations</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {STATUS_ITEMS.map((s) => (
                                    <div
                                        key={s.label}
                                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className={`h-2.5 w-2.5 rounded-full ${s.ok ? 'bg-primary' : 'bg-amber-500'}`} />
                                            <span className="text-sm font-medium text-slate-700">{s.label}</span>
                                        </div>
                                        <span className={`text-xs font-semibold ${s.ok ? 'text-foreground' : 'text-amber-600'}`}>
                                            {s.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
                                <p className="mt-1 text-sm text-slate-500">Common admin shortcuts</p>
                            </div>

                            <div className="space-y-3">
                                <Button
                                    onClick={() => navigate('/admin/places')}
                                    className="h-12 w-full justify-center rounded-lg bg-primary px-4 text-primary-foreground hover:bg-[#eea022]"
                                >
                                    Add New Place
                                </Button>

                                <Button
                                    onClick={() => navigate('/admin/events')}
                                    variant="outline"
                                    className="h-12 w-full justify-center rounded-lg bg-primary px-4 text-primary-foreground hover:bg-[#eea022]"
                                >
                                    Add New Event
                                </Button>

                                <Button
                                    onClick={() => navigate('/admin/notifications')}
                                    variant="outline"
                                    className="h-12 w-full justify-center rounded-lg bg-primary px-4 text-primary-foreground hover:bg-[#eea022]"
                                >
                                    Send Notification
                                </Button>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
