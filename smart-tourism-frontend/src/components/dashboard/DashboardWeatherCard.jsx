

// export default function DashboardWeatherCard({ weather }) {
//     const temp = weather ? `${Math.round(weather.temperature)}°C` : '—';
//     const feels = weather ? `${Math.round(weather.feelsLike)}°C` : null;
//     const vis = weather?.visibility
//         ? `${(weather.visibility / 1000).toFixed(1)} km`
//         : '—';

//     return (
//         <div
//             className="h-full rounded-3xl shadow-lg flex flex-col justify-between p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
//             style={{
//                 background:
//                     'linear-gradient(135deg, #4A9FD4 0%, #6BB8E8 50%, #98CFEE 100%)'
//             }}
//         >

//             {/* Top Section */}
//             <div>
//                 {/* <p className="text-xl font-bold text-slate-800">Weather</p>
//                 <p className="text-md text-slate-600 mb-4">
//                     Current conditions
//                 </p> */}

//                 <div className="flex justify-between items-start">
//                     <div>
//                         <p className="text-2xl font-bold text-slate-900">Weather</p>
//                         <p className="text-md text-slate-700">
//                             Current conditions
//                         </p>
//                     </div>

//                     <span className="text-xl font-semibold bg-white/70 px-4 py-2 rounded-full text-slate-900">
//                         {weather?.location || weather?.city || "Your Location"}
//                     </span>
//                 </div>
//                 {/* <div className="flex items-center gap-2 mt-1">
//                     <span className="w-2 h-2 bg-red-600 rounded-full"></span>
//                     <p className="text-2xl font-bold text-slate-800 ">
//                         {weather?.location || "Your Location"}
//                     </p>
//                 </div> */}

//                 <div className="flex items-end gap-3 mt-6">
//                     <span className="text-5xl font-extrabold text-slate-900">
//                         {temp}
//                     </span>
//                     {feels && (
//                         <span className="text-xl text-slate-700 mb-1">
//                             {feels}
//                         </span>
//                     )}
//                 </div>

//                 <p className="text-2xl text-slate-800 mt-3 capitalize">
//                     {weather?.description || '—'}
//                 </p>
//             </div>

//             {/* Bottom Pills */}
//             <div className="flex justify-between gap-4 mt-6">
//                 <div className="flex-1 rounded-xl p-3 bg-slate-800 text-white text-center">
//                     <p className="text-lg opacity-70">Pressure</p>
//                     <p className="font-bold text-md">{weather?.pressure || '—'} mb</p>
//                 </div>

//                 <div className="flex-1 rounded-xl p-3 bg-green-500 text-white text-center">
//                     <p className="text-lg opacity-90">Visibility</p>
//                     <p className="font-bold text-md">{vis}</p>
//                 </div>

//                 <div className="flex-1 rounded-xl p-3 bg-white text-slate-700 text-center">
//                     <p className="text-lg text-slate-600">Humidity</p>
//                     <p className="font-bold text-md">
//                         {weather?.humidity || '—'}%
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// }



export default function DashboardWeatherCard({ weather }) {
    const temp = weather ? `${Math.round(weather.temperature)}°C` : '—';
    const feels = weather ? `${Math.round(weather.feelsLike)}°C` : null;
    const vis = weather?.visibility
        ? `${(weather.visibility / 1000).toFixed(1)} km`
        : '—';

    return (
        <div
            className="h-full rounded-3xl flex flex-col justify-between p-6 transition-all duration-300"
            style={{
                background: 'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                position: 'relative',
                overflow: 'hidden',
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

            {/* Top Section */}
            <div style={{ position: 'relative', zIndex: 1 }}>

                <div className="flex justify-between items-start">
                    <div>
                        <p style={{
                            fontSize: '11px', fontWeight: '600', letterSpacing: '0.12em',
                            textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
                            margin: '0 0 4px',
                        }}>
                            Weather
                        </p>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
                            Current conditions
                        </p>
                    </div>

                    <span style={{
                        fontSize: '13px', fontWeight: '600',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        padding: '6px 14px', borderRadius: '999px',
                        color: 'rgba(255,255,255,0.85)',
                        backdropFilter: 'blur(8px)',
                    }}>
                        {weather?.location || weather?.city || 'Your Location'}
                    </span>
                </div>

                <div className="flex items-end gap-3 mt-6">
                    <span style={{
                        fontSize: '58px', fontWeight: '800', color: '#ffffff',
                        lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.3)',
                    }}>
                        {temp}
                    </span>
                    {feels && (
                        <span style={{
                            fontSize: '16px', color: 'rgba(255,255,255,0.5)',
                            marginBottom: '8px', fontWeight: '500',
                        }}>
                            Feels {feels}
                        </span>
                    )}
                </div>

                <p style={{
                    fontSize: '16px', color: 'rgba(255,255,255,0.75)',
                    marginTop: '8px', fontWeight: '500', textTransform: 'capitalize',
                }}>
                    {weather?.description || '—'}
                </p>
            </div>

            {/* Bottom Pills */}
            <div className="flex justify-between gap-3 mt-6" style={{ position: 'relative', zIndex: 1 }}>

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
                        margin: '0 0 4px', letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                    }}>
                        Pressure
                    </p>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#fff', margin: 0 }}>
                        {weather?.pressure || '—'}{' '}
                        <span style={{ fontSize: '11px', fontWeight: '400', opacity: 0.6 }}>mb</span>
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
                        margin: '0 0 4px', letterSpacing: '0.08em',
                        textTransform: 'uppercase',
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
                        margin: '0 0 4px', letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                    }}>
                        Humidity
                    </p>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#93c5fd', margin: 0 }}>
                        {weather?.humidity || '—'}
                        <span style={{ fontSize: '11px', fontWeight: '400', opacity: 0.7 }}>%</span>
                    </p>
                </div>

            </div>
        </div>
    );
}