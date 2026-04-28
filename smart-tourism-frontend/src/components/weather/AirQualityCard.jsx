import { aqiLabel } from '@/hooks/useWeather';

export default function AirQualityCard({ aqi, windSpeed }) {
    const level = aqi?.aqi ?? 3;
    const pm25Display = aqi?.pm25 ? `${aqi.pm25} µg/m³` : '—';
    const mainPollutant = aqi?.mainPollutant || 'PM 2.5';

    const aqiScaleMap = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 280 };
    const displayNum = aqi ? (aqiScaleMap[aqi.aqi] ?? '—') : '—';

    const isGood = level <= 2;
    const isStandard = level === 3;
    const isHazardous = level >= 4;

    // Color per level for progress bar & AQI badge
    const levelColor = level <= 2 ? '#22c55e'
        : level === 3 ? '#f59e0b'
            : level === 4 ? '#f97316'
                : '#ef4444';

    const segmentColors = {
        Good: { active: 'rgba(34,197,94,0.25)', text: '#4ade80', border: 'rgba(34,197,94,0.4)' },
        Standard: { active: 'rgba(245,158,11,0.25)', text: '#fbbf24', border: 'rgba(245,158,11,0.4)' },
        Hazardous: { active: 'rgba(239,68,68,0.25)', text: '#f87171', border: 'rgba(239,68,68,0.4)' },
    };

    return (
        <div
            className="rounded-3xl overflow-hidden transition-all duration-300"
            style={{
                background: 'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
                minHeight: '260px',
                position: 'relative',
                boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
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
                width: '220px', height: '220px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '-50px', left: '-50px',
                width: '180px', height: '180px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
            }} />

            <div className="p-5" style={{ position: 'relative', zIndex: 1 }}>

                {/* SVG illustration — unchanged */}
                <svg
                    style={{ position: 'absolute', right: '8px', top: '8px', opacity: 0.75 }}
                    width="110" height="90" viewBox="0 0 110 90"
                >
                    <ellipse cx="30" cy="50" rx="28" ry="18" fill="white" opacity="0.7" />
                    <ellipse cx="55" cy="40" rx="35" ry="22" fill="white" opacity="0.6" />
                    <ellipse cx="75" cy="55" rx="25" ry="16" fill="white" opacity="0.5" />
                    <polygon points="85,10 100,30 85,50 70,30" fill="#FF8C00" opacity="0.9" />
                    <polygon points="85,10 100,30 85,28 70,30" fill="#FFB347" opacity="0.7" />
                    <line x1="85" y1="50" x2="80" y2="80" stroke="#FF8C00" strokeWidth="1.5" strokeDasharray="3 2" />
                </svg>

                {/* Header */}
                <div className="mb-2">
                    <p style={{
                        fontSize: '11px', fontWeight: '600', letterSpacing: '0.12em',
                        textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
                        margin: '0 0 4px',
                    }}>
                        Air Quality
                    </p>
                    <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
                        Main pollutant:{' '}
                        <span style={{ fontWeight: '600', color: 'rgba(255,255,255,0.85)' }}>
                            {mainPollutant}
                        </span>
                    </p>
                </div>

                {/* AQI number + badge */}
                <div className="mt-6">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                            fontSize: '58px', fontWeight: '800', color: '#ffffff',
                            lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.3)',
                        }}>
                            {displayNum}
                        </span>
                        {aqi && (
                            <span style={{
                                fontSize: '11px', fontWeight: '700',
                                padding: '4px 10px', borderRadius: '999px',
                                background: levelColor + '33',
                                border: `1px solid ${levelColor}66`,
                                color: levelColor,
                                letterSpacing: '0.08em',
                            }}>
                                AQI
                            </span>
                        )}
                    </div>

                    {/* Wind + PM2.5 */}
                    <p style={{
                        fontSize: '14px', color: 'rgba(255,255,255,0.65)',
                        marginTop: '14px', fontWeight: '500',
                        display: 'flex', alignItems: 'center', gap: '8px',
                        flexWrap: 'wrap',
                    }}>
                        <span>
                            {windSpeed ? `💨 ${windSpeed} m/s Wind` : 'Wind data loading'}
                        </span>
                        {aqi?.pm25 && (
                            <span style={{
                                fontSize: '12px', color: 'rgba(255,255,255,0.45)',
                                background: 'rgba(255,255,255,0.08)',
                                padding: '2px 8px', borderRadius: '999px',
                                border: '1px solid rgba(255,255,255,0.12)',
                            }}>
                                PM 2.5: {pm25Display}
                            </span>
                        )}
                    </p>
                </div>

                {/* Segmented toggle */}
                <div style={{
                    marginTop: '20px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    padding: '4px',
                    display: 'flex',
                    gap: '4px',
                }}>
                    {[
                        { label: 'Good', active: isGood },
                        { label: 'Standard', active: isStandard },
                        { label: 'Hazardous', active: isHazardous },
                    ].map(({ label, active }) => {
                        const cfg = segmentColors[label];
                        return (
                            <div
                                key={label}
                                style={{
                                    flex: 1, textAlign: 'center',
                                    padding: '8px 4px',
                                    borderRadius: '12px',
                                    fontSize: '12px', fontWeight: '700',
                                    letterSpacing: '0.03em',
                                    transition: 'all 0.3s ease',
                                    background: active ? cfg.active : 'transparent',
                                    border: active ? `1px solid ${cfg.border}` : '1px solid transparent',
                                    color: active ? cfg.text : 'rgba(255,255,255,0.35)',
                                }}
                            >
                                {label}
                            </div>
                        );
                    })}
                </div>

                {/* Progress bar */}
                <div style={{
                    marginTop: '16px',
                    height: '6px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.1)',
                    overflow: 'hidden',
                }}>
                    {/* Multi-colour track */}
                    <div style={{
                        height: '100%',
                        borderRadius: '999px',
                        background: 'linear-gradient(90deg, #22c55e 0%, #f59e0b 50%, #ef4444 100%)',
                        opacity: 0.35,
                        position: 'absolute',
                        width: '100%',
                    }} />
                    <div
                        style={{
                            height: '100%',
                            borderRadius: '999px',
                            background: levelColor,
                            width: aqi ? `${(level / 5) * 100}%` : '50%',
                            transition: 'width 0.7s ease',
                            boxShadow: `0 0 8px ${levelColor}`,
                        }}
                    />
                </div>

            </div>
        </div>
    );
}