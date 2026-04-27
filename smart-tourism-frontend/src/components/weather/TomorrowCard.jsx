import { Wind, Droplets, ArrowUp, ArrowDown, Eye } from 'lucide-react';

// Dynamic background based on weather condition
function getWeatherTheme(condition = '', temp = null) {
    const c = condition.toLowerCase();

    if (c.includes('thunderstorm'))
        return {
            bg: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            accent: '#7b8fff',
            emoji: '⛈️',
            particles: 'rain',
        };
    if (c.includes('rain') || c.includes('drizzle'))
        return {
            bg: 'linear-gradient(145deg, #2c3e50 0%, #3d5a70 50%, #4a7fa5 100%)',
            accent: '#89c4e1',
            emoji: '🌧️',
            particles: 'rain',
        };
    if (c.includes('snow'))
        return {
            bg: 'linear-gradient(145deg, #c9d6df 0%, #a8c0cc 50%, #7fa8be 100%)',
            accent: '#e8f4f8',
            emoji: '❄️',
            particles: 'snow',
        };
    if (c.includes('mist') || c.includes('fog') || c.includes('haze'))
        return {
            bg: 'linear-gradient(145deg, #6b7280 0%, #9ca3af 50%, #d1d5db 100%)',
            accent: '#f3f4f6',
            emoji: '🌫️',
            particles: null,
        };
    if (c.includes('cloud'))
        return {
            bg: 'linear-gradient(145deg, #4b6cb7 0%, #6b8dd6 50%, #8ba7e8 100%)',
            accent: '#dce9ff',
            emoji: '⛅',
            particles: null,
        };
    if (c.includes('clear') || c.includes('sun')) {
        if (temp !== null && temp > 35)
            return {
                bg: 'linear-gradient(145deg, #f7971e 0%, #e55d26 50%, #c0392b 100%)',
                accent: '#ffe4c4',
                emoji: '🌤️',
                particles: 'heat',
            };
        return {
            bg: 'linear-gradient(145deg, #1a6dff 0%, #0d9ef5 50%, #00d2ff 100%)',
            accent: '#fff9c4',
            emoji: '☀️',
            particles: null,
        };
    }
    // default
    return {
        bg: 'linear-gradient(145deg, #2d5a8e 0%, #1e7fd4 50%, #54a0d9 100%)',
        accent: '#dce9ff',
        emoji: '🌡️',
        particles: null,
    };
}

function getTravelTip(condition = '', temp = null) {
    const c = condition.toLowerCase();
    if (c.includes('thunderstorm')) return 'Stay indoors — severe weather ahead';
    if (c.includes('rain')) return 'Carry an umbrella tomorrow';
    if (c.includes('snow')) return 'Dress warm — icy conditions likely';
    if (c.includes('fog')) return 'Drive carefully — low visibility';
    if (temp !== null && temp > 38) return 'Extreme heat — stay hydrated';
    if (temp !== null && temp > 32) return 'Very hot — limit outdoor exposure';
    if (c.includes('clear')) return 'Perfect day for outdoor plans!';
    if (c.includes('cloud')) return 'Mild day — good for a walk';
    return 'Check back for updates';
}

export default function TomorrowCard({ cityName, tomorrow, currentTemp }) {
    const condition = tomorrow?.condition ?? 'Clear';
    const highTemp = tomorrow?.high ?? null;
    const lowTemp = tomorrow?.low ?? null;
    const humidity = tomorrow?.humidity ?? null;
    const windSpeed = tomorrow?.windSpeed ?? null;
    const pop = tomorrow?.pop ?? null;

    const theme = getWeatherTheme(condition, highTemp);
    const tip = getTravelTip(condition, highTemp);

    const displayTemp = highTemp !== null ? `${highTemp}°` : currentTemp ?? '—';

    return (
        <div
            style={{
                background: theme.bg,
                borderRadius: '24px',
                minHeight: '260px',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '0',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                cursor: 'default',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.25)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            {/* Decorative circle blobs */}
            <div style={{
                position: 'absolute', top: '-40px', right: '-40px',
                width: '160px', height: '160px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)', pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '-30px', left: '-30px',
                width: '120px', height: '120px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)', pointerEvents: 'none',
            }} />

            {/* Top section */}
            <div style={{ padding: '20px 20px 0', position: 'relative', zIndex: 1 }}>
                {/* Label + emoji */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{
                        fontSize: '11px', fontWeight: '600', letterSpacing: '0.12em',
                        textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)',
                    }}>
                        Tomorrow
                    </span>
                    <span style={{ fontSize: '28px', lineHeight: 1 }}>{theme.emoji}</span>
                </div>

                {/* City */}
                <p style={{
                    fontSize: '20px', fontWeight: '700', color: '#fff',
                    margin: '0 0 12px', lineHeight: 1.2,
                    textShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }}>
                    {cityName}
                </p>

                {/* Temp + condition */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                    <p style={{
                        fontSize: '56px', fontWeight: '800', color: '#fff',
                        lineHeight: 1, margin: 0,
                        textShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}>
                        {displayTemp}
                    </p>
                    <div style={{ marginBottom: '6px' }}>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.85)', margin: '0 0 2px', fontWeight: '500' }}>
                            {condition}
                        </p>
                        {highTemp !== null && lowTemp !== null && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                                    <ArrowUp size={11} /> {highTemp}°
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', color: 'rgba(255,255,255,0.55)' }}>
                                    <ArrowDown size={11} /> {lowTemp}°
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Stats row */}
            {(humidity !== null || windSpeed !== null || pop !== null) && (
                <div style={{
                    display: 'flex', gap: '0',
                    margin: '16px 20px 0',
                    background: 'rgba(0,0,0,0.18)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    position: 'relative', zIndex: 1,
                }}>
                    {humidity !== null && (
                        <div style={{ flex: 1, padding: '10px 8px', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.1)' }}>
                            <Droplets size={14} color="rgba(255,255,255,0.7)" style={{ margin: '0 auto 3px', display: 'block' }} />
                            <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#fff' }}>{humidity}%</p>
                            <p style={{ margin: 0, fontSize: '10px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.05em' }}>Humidity</p>
                        </div>
                    )}
                    {windSpeed !== null && (
                        <div style={{ flex: 1, padding: '10px 8px', textAlign: 'center', borderRight: pop !== null ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
                            <Wind size={14} color="rgba(255,255,255,0.7)" style={{ margin: '0 auto 3px', display: 'block' }} />
                            <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#fff' }}>{Math.round(windSpeed)} m/s</p>
                            <p style={{ margin: 0, fontSize: '10px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.05em' }}>Wind</p>
                        </div>
                    )}
                    {pop !== null && (
                        <div style={{ flex: 1, padding: '10px 8px', textAlign: 'center' }}>
                            <Eye size={14} color="rgba(255,255,255,0.7)" style={{ margin: '0 auto 3px', display: 'block' }} />
                            <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#fff' }}>{Math.round(pop * 100)}%</p>
                            <p style={{ margin: 0, fontSize: '10px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.05em' }}>Rain</p>
                        </div>
                    )}
                </div>
            )}

            {/* ── Travel tip strip ── */}
            <div style={{
                margin: '12px 20px 20px',
                padding: '10px 14px',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '12px',
                display: 'flex', alignItems: 'center', gap: '8px',
                position: 'relative', zIndex: 1,
                border: '1px solid rgba(255,255,255,0.15)',
            }}>
                <span style={{ fontSize: '14px' }}>💡</span>
                <p style={{
                    margin: 0, fontSize: '12px', fontWeight: '500',
                    color: 'rgba(255,255,255,0.9)', lineHeight: 1.4,
                }}>
                    {tip}
                </p>
            </div>
        </div>
    );
}