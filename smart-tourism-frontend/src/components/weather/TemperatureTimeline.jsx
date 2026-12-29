import { useState } from 'react';
import { Thermometer, Droplets, Wind } from 'lucide-react';
import { conditionEmoji } from '@/hooks/useWeather';

// Metric color themes 
const METRIC_THEME = {
    temp: { stroke: '#f97316', gradStart: 'rgba(249,115,22,0.25)', gradEnd: 'rgba(249,115,22,0)', dot: '#f97316', glow: 'rgba(249,115,22,0.5)' },
    humidity: { stroke: '#38bdf8', gradStart: 'rgba(56,189,248,0.22)', gradEnd: 'rgba(56,189,248,0)', dot: '#38bdf8', glow: 'rgba(56,189,248,0.5)' },
    windSpeed: { stroke: '#a78bfa', gradStart: 'rgba(167,139,250,0.22)', gradEnd: 'rgba(167,139,250,0)', dot: '#a78bfa', glow: 'rgba(167,139,250,0.5)' },
};

function TempWave({ hourly, metric }) {
    if (!hourly.length) {
        return (
            <div style={{
                height: '140px', borderRadius: '16px',
                background: 'rgba(255,255,255,0.06)',
                animation: 'pulse 2s infinite',
            }} />
        );
    }

    const values = hourly.map(h => {
        if (metric === 'humidity') return h.humidity ?? 0;
        if (metric === 'windSpeed') return h.windSpeed ?? 0;
        return h.temp;
    });

    const unit = metric === 'humidity' ? '%' : metric === 'windSpeed' ? 'm/s' : '°';
    const theme = METRIC_THEME[metric];

    const min = Math.min(...values) - 4;
    const max = Math.max(...values) + 4;
    const range = max - min || 1;

    const W = 340, H = 100;
    const xs = hourly.map((_, i) => 30 + (i / (hourly.length - 1)) * (W - 60));
    const ys = values.map(v => H - ((v - min) / range) * (H - 20));

    let d = `M ${xs[0]} ${ys[0]}`;
    for (let i = 0; i < xs.length - 1; i++) {
        const mx = (xs[i] + xs[i + 1]) / 2;
        d += ` C ${mx} ${ys[i]}, ${mx} ${ys[i + 1]}, ${xs[i + 1]} ${ys[i + 1]}`;
    }

    const gradId = `waveGrad-${metric}`;
    const glowId = `glowFilter-${metric}`;

    return (
        <svg width="100%" viewBox={`0 0 ${W} ${H + 40}`} style={{ overflow: 'visible' }}>
            <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.gradStart.replace('rgba', 'rgb').replace(/,[^,]+\)/, ')')} stopOpacity="0.25" />
                    <stop offset="100%" stopColor={theme.gradStart.replace('rgba', 'rgb').replace(/,[^,]+\)/, ')')} stopOpacity="0" />
                </linearGradient>
                <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* Gradient fill */}
            <path
                d={`${d} L ${xs[xs.length - 1]} ${H + 10} L ${xs[0]} ${H + 10} Z`}
                fill={`url(#${gradId})`}
            />

            {/* Glow line blurred duplicate */}
            <path
                d={d} fill="none"
                stroke={theme.stroke} strokeWidth="4"
                strokeLinecap="round" opacity="0.3"
                filter={`url(#${glowId})`}
            />

            {/* Main curve */}
            <path
                d={d} fill="none"
                stroke={theme.stroke} strokeWidth="2.5"
                strokeLinecap="round"
            />

            {xs.map((x, i) => (
                <g key={i}>
                    {/* Condition emoji */}
                    <text x={x} y={ys[i] - 16} textAnchor="middle" fontSize="16">
                        {conditionEmoji(hourly[i].condition)}
                    </text>

                    {/* Outer glow ring */}
                    <circle cx={x} cy={ys[i]} r="9" fill={theme.glow} opacity="0.25" />
                    {/* Dot */}
                    <circle cx={x} cy={ys[i]} r="5.5" fill={theme.dot} />
                    <circle cx={x} cy={ys[i]} r="2.5" fill="white" />

                    {/* Vertical dashed guide line */}
                    <line
                        x1={x} y1={ys[i] + 6} x2={x} y2={H + 6}
                        stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3"
                    />

                    {/* Value label */}
                    <text x={x} y={H + 20} textAnchor="middle" fontSize="13" fontWeight="700" fill="rgba(255,255,255,0.9)">
                        {values[i]}{unit}
                    </text>
                    {/* Time label */}
                    <text x={x} y={H + 34} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.4)" letterSpacing="0.5">
                        {hourly[i].label}
                    </text>
                </g>
            ))}
        </svg>
    );
}

export default function TemperatureTimeline({ hourly }) {
    const [metric, setMetric] = useState('temp');

    const toggles = [
        { id: 'temp', icon: <Thermometer className="w-4 h-4" />, title: 'Temperature' },
        { id: 'humidity', icon: <Droplets className="w-4 h-4" />, title: 'Humidity' },
        { id: 'windSpeed', icon: <Wind className="w-4 h-4" />, title: 'Wind Speed' },
    ];

    const label = toggles.find(t => t.id === metric)?.title ?? 'Temperature';
    const theme = METRIC_THEME[metric];

    return (
        <div
            style={{
                background: 'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
                borderRadius: '24px',
                padding: '20px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'box-shadow 0.3s ease, transform 0.3s ease',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 20px 48px rgba(0,0,0,0.35)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.25)';
            }}
        >
            {/* Decorative blobs */}
            <div style={{
                position: 'absolute', top: '-60px', right: '-60px',
                width: '200px', height: '200px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '-40px', left: '-40px',
                width: '160px', height: '160px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.02)', pointerEvents: 'none',
            }} />

            {/* Header */}
            <div style={{
                display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-start',
                justifyContent: 'space-between', marginBottom: '16px',
                position: 'relative', zIndex: 1,
            }}>
                <div>
                    <p style={{
                        fontSize: '11px', fontWeight: '600', letterSpacing: '0.12em',
                        textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
                        margin: '0 0 4px',
                    }}>
                        Today's Forecast
                    </p>
                    <h2 style={{
                        fontSize: '20px', fontWeight: '800', color: '#ffffff',
                        lineHeight: 1.2, margin: 0,
                        textShadow: '0 1px 6px rgba(0,0,0,0.2)',
                    }}>
                        How's the<br />
                        <span style={{ color: theme.stroke, transition: 'color 0.3s' }}>
                            {label.toLowerCase()}
                        </span>{' '}today?
                    </h2>
                </div>

                {/* Metric toggles */}
                <div style={{ display: 'flex', gap: '8px' }}>
                    {toggles.map(btn => {
                        const active = metric === btn.id;
                        const t = METRIC_THEME[btn.id];
                        return (
                            <button
                                key={btn.id}
                                title={btn.title}
                                onClick={() => setMetric(btn.id)}
                                style={{
                                    width: '38px', height: '38px',
                                    borderRadius: '12px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: active ? `1px solid ${t.stroke}66` : '1px solid rgba(255,255,255,0.1)',
                                    background: active
                                        ? `linear-gradient(135deg, ${t.gradStart}, ${t.gradStart})`
                                        : 'rgba(255,255,255,0.06)',
                                    color: active ? t.stroke : 'rgba(255,255,255,0.35)',
                                    cursor: 'pointer',
                                    transition: 'all 0.25s ease',
                                    boxShadow: active ? `0 0 12px ${t.glow}` : 'none',
                                }}
                            >
                                {btn.icon}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chart */}
            <div style={{ position: 'relative', zIndex: 1 }}>
                <TempWave hourly={hourly} metric={metric} />
            </div>
        </div>
    );
}
