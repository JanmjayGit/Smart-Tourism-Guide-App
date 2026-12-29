import { uvLabel } from '@/hooks/useWeather';

export default function UVIndexCard({ temperature }) {
    const uvi = temperature != null ? Math.max(1, Math.round(temperature / 5) + 1) : null;
    const meta = uvi ? uvLabel(uvi) : { label: '—', color: '#94a3b8' };

    return (
        <div
            className="rounded-lg p-5 flex items-center gap-4 text-white"
            style={{ background: '#141b2b' }}
        >

            {/* UVI + badge */}
            <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-3xl font-extrabold">
                        {uvi ?? '—'} UVI
                    </p>
                    <span
                        className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                        style={{ background: '#eeefe9', color: '#111111', border: '1px solid ' + meta.color }}
                    >
                        {meta.label}
                    </span>
                </div>
                <p className="text-sm text-white/60 mt-1">Temperature-based estimate</p>
            </div>
        </div>
    );
}
