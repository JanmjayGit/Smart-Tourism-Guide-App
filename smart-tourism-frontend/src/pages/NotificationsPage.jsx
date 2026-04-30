import { useState } from 'react';
import {
    Bell, Check, CheckCheck, Trash2, Info, AlertTriangle,
    Calendar, Cloud, Zap, Inbox, BellOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useNotifications } from '@/hooks/useNotifications';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';
import { toast } from 'sonner';


const TYPE_CONFIG = {
    EVENT_ALERT: {
        Icon: Calendar, color: '#f97316',
        bg: '#fff7ed', border: '#fed7aa',
        label: 'Event', dot: '#f97316',
    },
    WEATHER_ALERT: {
        Icon: Cloud, color: '#3b82f6',
        bg: '#eff6ff', border: '#bfdbfe',
        label: 'Weather', dot: '#3b82f6',
    },
    EMERGENCY_ALERT: {
        Icon: AlertTriangle, color: '#ef4444',
        bg: '#fef2f2', border: '#fecaca',
        label: 'Emergency', dot: '#ef4444',
    },
    RECOMMENDATION: {
        Icon: Zap, color: '#8b5cf6',
        bg: '#f5f3ff', border: '#ddd6fe',
        label: 'Tip', dot: '#8b5cf6',
    },
};

const DEFAULT_CONFIG = {
    Icon: Info, color: '#6b7280',
    bg: '#f9fafb', border: '#e5e7eb',
    label: 'Info', dot: '#6b7280',
};

const getCfg = (type) => TYPE_CONFIG[type] ?? DEFAULT_CONFIG;

const FILTERS = [
    { key: 'ALL', label: 'All' },
    { key: 'UNREAD', label: 'Unread' },
    { key: 'EVENT_ALERT', label: 'Events' },
    { key: 'WEATHER_ALERT', label: 'Weather' },
    { key: 'EMERGENCY_ALERT', label: 'Emergency' },
    { key: 'RECOMMENDATION', label: 'Tips' },
];

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}d ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}



export default function NotificationsPage() {
    const { notifications, unreadCount, loading, markAsRead, markAllAsRead, refetch } = useNotifications();
    const [filter, setFilter] = useState('ALL');
    const [deleting, setDeleting] = useState(null);


    const handleDelete = async (id) => {
        try {
            setDeleting(id);
            const token = localStorage.getItem('token');
            await axios.delete(apiEndpoints.DELETE_NOTIFICATION(id), {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success('Notification deleted');
            refetch();
        } catch {
            toast.error('Failed to delete notification');
        } finally {
            setDeleting(null);
        }
    };

    const filtered = (() => {
        if (filter === 'ALL') return notifications;
        if (filter === 'UNREAD') return notifications.filter(n => !n.read && !n.isRead);
        return notifications.filter(n => n.type === filter);
    })();

    const priorityColor = (p) => ({
        CRITICAL: '#ef4444',
        HIGH: '#f97316',
        MEDIUM: '#eab308',
        LOW: '#6b7280',
    }[p] || '#6b7280');

    return (
        <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Mono:wght@400;500&display=swap');
                .notif-row { transition: background 0.15s ease, box-shadow 0.15s ease; }
                .notif-row:hover .notif-actions { opacity: 1; }
                .notif-actions { opacity: 0; transition: opacity 0.15s ease; }
                .filter-pill { transition: all 0.15s ease; border: none; cursor: pointer; }
                ::-webkit-scrollbar { width: 4px; }
                ::-webkit-scrollbar-track { background: #f1f5f9; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
            `}</style>

            {/* header  */}
            <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
                                <Bell className="w-5 h-5 text-gray-600" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-900 leading-tight">Notifications</h1>
                                <p className="text-xs text-gray-400">
                                    {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                                </p>
                            </div>
                        </div>

                        {unreadCount > 0 && (
                            <Button
                                size="sm"
                                onClick={markAllAsRead}
                                className="bg-gray-900 hover:bg-gray-800 text-white text-xs rounded-lg gap-1.5 h-8"
                            >
                                <CheckCheck className="w-3.5 h-3.5" />
                                Mark all read
                            </Button>
                        )}
                    </div>

                    {/* Filter pills */}
                    <div className="flex gap-1.5 pb-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                        {FILTERS.map(f => {
                            const isActive = filter === f.key;
                            const cfg = f.key !== 'ALL' && f.key !== 'UNREAD' ? getCfg(f.key) : null;
                            return (
                                <button
                                    key={f.key}
                                    onClick={() => setFilter(f.key)}
                                    className="filter-pill px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap"
                                    style={{
                                        background: isActive
                                            ? (cfg?.color || '#111827')
                                            : '#fff',
                                        border: `1.5px solid ${isActive ? (cfg?.color || '#111827') : '#e5e7eb'}`,
                                        color: isActive ? '#fff' : '#6b7280',
                                    }}
                                >
                                    {f.label}
                                    {f.key === 'UNREAD' && unreadCount > 0 && (
                                        <span
                                            className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold"
                                            style={{
                                                background: isActive ? 'rgba(255,255,255,0.3)' : '#ef4444',
                                                color: '#fff',
                                            }}
                                        >
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5">

                {loading ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
                                <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0 bg-gray-100" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-3.5 w-1/2 bg-gray-100" />
                                    <Skeleton className="h-3 w-3/4 bg-gray-100" />
                                    <Skeleton className="h-2.5 w-1/4 bg-gray-100" />
                                </div>
                            </div>
                        ))}
                    </div>

                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                            {filter === 'UNREAD' ? (
                                <CheckCheck className="w-7 h-7 text-gray-300" />
                            ) : (
                                <BellOff className="w-7 h-7 text-gray-300" />
                            )}
                        </div>
                        <p className="text-base font-semibold text-gray-500">
                            {filter === 'UNREAD' ? 'All caught up!' : 'No notifications'}
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                            {filter === 'UNREAD'
                                ? 'You have no unread notifications.'
                                : 'Nothing here yet. Check back later.'}
                        </p>
                    </div>

                ) : (
                    <div className="space-y-2">
                        {filtered.map((notif, idx) => {
                            const cfg = getCfg(notif.type);
                            const { Icon } = cfg;
                            const isRead = notif.read || notif.isRead;
                            const sentAt = notif.sentAt || notif.createdAt;
                            const priority = notif.priority;

                            return (
                                <div
                                    key={notif.id}
                                    className={`notif-row group flex items-start gap-3 p-4 rounded-2xl border cursor-pointer
                                        ${isRead
                                            ? 'bg-white border-gray-100'
                                            : 'bg-white border-gray-200 shadow-sm'
                                        }`}
                                    style={{
                                        // Subtle left accent for unread
                                        borderLeft: !isRead ? `3px solid ${cfg.color}` : undefined,
                                    }}
                                    onClick={() => !isRead && markAsRead(notif.id)}
                                >
                                    {/* Type icon */}
                                    <div
                                        className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                                        style={{ background: cfg.bg, border: `1.5px solid ${cfg.border}` }}
                                    >
                                        <Icon className="w-5 h-5" style={{ color: cfg.color }} />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-sm leading-snug ${isRead ? 'text-gray-600' : 'text-gray-900 font-semibold'}`}>
                                                {notif.title || notif.message}
                                            </p>
                                            {!isRead && (
                                                <div
                                                    className="flex-shrink-0 w-2 h-2 rounded-full mt-1.5"
                                                    style={{ background: cfg.color }}
                                                />
                                            )}
                                        </div>

                                        {notif.message && notif.message !== notif.title && (
                                            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">
                                                {notif.message}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            <span
                                                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                                                style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
                                            >
                                                {cfg.label}
                                            </span>

                                            {priority && (
                                                <span
                                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                                                    style={{
                                                        background: `${priorityColor(priority)}12`,
                                                        color: priorityColor(priority),
                                                        border: `1px solid ${priorityColor(priority)}30`,
                                                    }}
                                                >
                                                    {priority}
                                                </span>
                                            )}

                                            <span
                                                className="text-[10px] text-gray-400"
                                                style={{ fontFamily: "'DM Mono', monospace" }}
                                            >
                                                {timeAgo(sentAt)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Hover actions */}
                                    <div className="notif-actions flex-shrink-0 flex items-center gap-1">
                                        {!isRead && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                                                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-green-50 transition"
                                                title="Mark as read"
                                            >
                                                <Check className="w-4 h-4 text-green-600" />
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDelete(notif.id); }}
                                            disabled={deleting === notif.id}
                                            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-50 transition"
                                            title="Delete"
                                        >
                                            {deleting === notif.id
                                                ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                                : <Trash2 className="w-4 h-4 text-red-400" />
                                            }
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Bottom padding hint */}
                        {filtered.length > 5 && (
                            <p className="text-center text-xs text-gray-400 pt-4 pb-2"
                                style={{ fontFamily: "'DM Mono', monospace" }}>
                                {filtered.length} notifications
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}