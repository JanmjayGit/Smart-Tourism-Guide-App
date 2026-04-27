// export default function WeatherCard({ weather }) {
//     const temp = weather ? `${Math.round(weather.temperature)}°C` : '—';
//     const feels = weather ? `${Math.round(weather.feelsLike)}°C` : null;
//     const vis = weather?.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : '—';

//     return (
//         <div
//             className="rounded-3xl shadow-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
//             style={{ background: 'linear-gradient(135deg, #c8e8f7 0%, #dbeffe 40%, #f5e6cb 100%)' }}
//         >
//             <div className="p-5 relative">
//                 {/* Inline cloud + sun illustration */}
//                 <svg className="absolute right-3 top-2 opacity-80" width="120" height="90" viewBox="0 0 120 90">
//                     <circle cx="88" cy="28" r="22" fill="#FFD166" opacity="0.9" />
//                     <circle cx="88" cy="28" r="16" fill="#FFEB99" opacity="0.7" />
//                     <ellipse cx="45" cy="58" rx="36" ry="22" fill="white" opacity="0.95" />
//                     <ellipse cx="65" cy="52" rx="28" ry="18" fill="white" opacity="0.9" />
//                     <ellipse cx="30" cy="62" rx="22" ry="14" fill="white" opacity="0.85" />
//                     <ellipse cx="60" cy="68" rx="40" ry="18" fill="#e0f0ff" opacity="0.6" />
//                 </svg>

//                 {/* Label */}
//                 <div className="mb-2">
//                     <p className="text-lg font-bold text-slate-800">Weather</p>
//                     <p className="text-md text-slate-600">What's the weather.</p>
//                 </div>

//                 {/* Temperature */}
//                 <div className="mt-6">
//                     <div className="flex items-end gap-2">
//                         <span className="text-5xl font-extrabold text-slate-800">{temp}</span>
//                         {feels && <span className="text-md text-slate-600 mb-2">{feels}</span>}
//                     </div>
//                     <p className="text-md text-slate-800 mt-1 capitalize">
//                         {weather?.description || weather?.condition || '—'}
//                     </p>
//                 </div>

//                 {/* Stat pills */}
//                 <div className="flex gap-8 mt-5">
//                     <div className="rounded-2xl px-6 py-4 bg-slate-800 text-white text-center">
//                         <p className="text-[14px] opacity-60">Pressure</p>
//                         <p className="text-md font-semibold">{weather?.pressure || '—'} mb</p>
//                     </div>
//                     <div className="rounded-2xl px-6 py-4 bg-green-500 text-white text-center">
//                         <p className="text-[14px] opacity-90">Visibility</p>
//                         <p className="text-md font-semibold">{vis}</p>
//                     </div>
//                     <div className="rounded-2xl px-6 py-4 bg-white text-slate-700 text-center">
//                         <p className="text-[14px] text-slate-600">Humidity</p>
//                         <p className="text-md font-semibold">{weather?.humidity || '—'}%</p>
//                     </div>
//                 </div>

//             </div>
//         </div>
//     );
// }


export default function WeatherCard({ weather }) {
    const temp = weather ? `${Math.round(weather.temperature)}°C` : '—';
    const feels = weather ? `${Math.round(weather.feelsLike)}°C` : null;
    const vis = weather?.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : '—';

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
            {/* Decorative background blobs */}
            <div style={{
                position: 'absolute', top: '-50px', right: '-50px',
                width: '200px', height: '200px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '-40px', left: '-40px',
                width: '160px', height: '160px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
            }} />

            <div className="p-5" style={{ position: 'relative', zIndex: 1 }}>

                {/* SVG illustration — unchanged */}
                <svg
                    style={{ position: 'absolute', right: '12px', top: '8px', opacity: 0.9 }}
                    width="120" height="90" viewBox="0 0 120 90"
                >
                    <circle cx="88" cy="28" r="22" fill="#FFD166" opacity="0.9" />
                    <circle cx="88" cy="28" r="16" fill="#FFEB99" opacity="0.7" />
                    <ellipse cx="45" cy="58" rx="36" ry="22" fill="white" opacity="0.95" />
                    <ellipse cx="65" cy="52" rx="28" ry="18" fill="white" opacity="0.9" />
                    <ellipse cx="30" cy="62" rx="22" ry="14" fill="white" opacity="0.85" />
                    <ellipse cx="60" cy="68" rx="40" ry="18" fill="#e0f0ff" opacity="0.6" />
                </svg>

                {/* Label */}
                <div className="mb-2">
                    <p style={{
                        fontSize: '11px', fontWeight: '600', letterSpacing: '0.12em',
                        textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)',
                        margin: '0 0 4px',
                    }}>
                        Current Weather
                    </p>
                    <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.65)', margin: 0 }}>
                        Real-time conditions
                    </p>
                </div>

                {/* Temperature */}
                <div className="mt-6">
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                        <span style={{
                            fontSize: '58px', fontWeight: '800', color: '#ffffff',
                            lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.3)',
                        }}>
                            {temp}
                        </span>
                        {feels && (
                            <span style={{
                                fontSize: '15px', color: 'rgba(255,255,255,0.55)',
                                marginBottom: '8px', fontWeight: '500',
                            }}>
                                Feels {feels}
                            </span>
                        )}
                    </div>
                    <p style={{
                        fontSize: '15px', color: 'rgba(255,255,255,0.8)',
                        marginTop: '6px', fontWeight: '500', textTransform: 'capitalize',
                    }}>
                        {weather?.description || weather?.condition || '—'}
                    </p>
                </div>

                {/* Stat pills */}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>

                    {/* Pressure */}
                    <div style={{
                        flex: 1, borderRadius: '16px', padding: '12px 10px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        textAlign: 'center',
                        backdropFilter: 'blur(8px)',
                    }}>
                        <p style={{
                            fontSize: '10px', color: 'rgba(255,255,255,0.45)',
                            margin: '0 0 4px', letterSpacing: '0.08em', textTransform: 'uppercase',
                        }}>
                            Pressure
                        </p>
                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#fff', margin: 0 }}>
                            {weather?.pressure || '—'} <span style={{ fontSize: '11px', fontWeight: '400', opacity: 0.6 }}>mb</span>
                        </p>
                    </div>

                    {/* Visibility */}
                    <div style={{
                        flex: 1, borderRadius: '16px', padding: '12px 10px',
                        background: 'linear-gradient(135deg, rgba(45,210,150,0.3) 0%, rgba(16,185,129,0.2) 100%)',
                        border: '1px solid rgba(45,210,150,0.25)',
                        textAlign: 'center',
                    }}>
                        <p style={{
                            fontSize: '10px', color: 'rgba(255,255,255,0.6)',
                            margin: '0 0 4px', letterSpacing: '0.08em', textTransform: 'uppercase',
                        }}>
                            Visibility
                        </p>
                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#6effd8', margin: 0 }}>
                            {vis}
                        </p>
                    </div>

                    {/* Humidity */}
                    <div style={{
                        flex: 1, borderRadius: '16px', padding: '12px 10px',
                        background: 'linear-gradient(135deg, rgba(96,165,250,0.25) 0%, rgba(59,130,246,0.15) 100%)',
                        border: '1px solid rgba(96,165,250,0.2)',
                        textAlign: 'center',
                    }}>
                        <p style={{
                            fontSize: '10px', color: 'rgba(255,255,255,0.6)',
                            margin: '0 0 4px', letterSpacing: '0.08em', textTransform: 'uppercase',
                        }}>
                            Humidity
                        </p>
                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#93c5fd', margin: 0 }}>
                            {weather?.humidity || '—'}<span style={{ fontSize: '11px', fontWeight: '400', opacity: 0.7 }}>%</span>
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}