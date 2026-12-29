import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useWeather } from '@/hooks/useWeather';

import WeatherTopBar from '@/components/weather/WeatherTopBar';
import WeatherCard from '@/components/weather/WeatherCard';
import AirQualityCard from '@/components/weather/AirQualityCard';
import TemperatureTimeline from '@/components/weather/TemperatureTimeline';
import TomorrowCard from '@/components/weather/TomorrowCard';
import SunArcCard from '@/components/weather/SunArcCard';
import UVIndexCard from '@/components/weather/UVIndexCard';
import WeatherPrediction from '@/components/weather/WeatherPrediction';
import { Cloudy } from 'lucide-react';

function DashboardSkeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-52 rounded-lg" />
                <Skeleton className="h-52 rounded-lg" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-4">
                <Skeleton className="h-56 rounded-lg" />
                <Skeleton className="h-56 rounded-lg" />
            </div>
        </div>
    );
}

function ErrorState({ message }) {
    return (
        <div className="flex h-64 flex-col items-center justify-center gap-3 px-4 text-center text-slate-400">
            <span><Cloudy size={36} className="text-slate-400" /></span>
            <p className="font-semibold text-slate-600">Could not load weather</p>
            <p className="text-sm">{message}</p>
        </div>
    );
}

export default function WeatherPage() {
    const [searchInput, setSearchInput] = useState('');
    const [city, setCity] = useState('');

    const { weather, extra, forecast, aqi, hourly, loading, error } =
        useWeather({ city: city || undefined });

    const cityName = weather?.location || 'Your Location';
    const currentTemp = Number.isFinite(weather?.temperature) ? `${Math.round(weather.temperature)}°C` : '—';
    const tomorrow = forecast[1] ?? null;
    const fiveDays = forecast.slice(1, 6);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            setCity(searchInput.trim());
            setSearchInput('');
        }
    };

    return (
        <div className="mx-auto flex w-full max-w-7xl flex-col xl:flex-row">
            <div className="flex min-w-0 flex-1 flex-col">
                <WeatherTopBar
                    searchInput={searchInput}
                    setSearchInput={setSearchInput}
                    onSearch={handleSearch}
                />

                <div className="flex flex-1 flex-col p-3 sm:p-4 lg:p-5">
                    {loading ? (
                        <DashboardSkeleton />
                    ) : error && !weather ? (
                        <ErrorState message={error} />
                    ) : (
                        <div className="grid flex-1 gap-4 sm:gap-5" style={{ fontFamily: "'Poppins', sans-serif" }}>
                            <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&amp;display=swap" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                                <WeatherCard weather={weather} />
                                <AirQualityCard
                                    aqi={aqi}
                                    windSpeed={weather?.windSpeed}
                                />
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 sm:gap-5">
                                <TemperatureTimeline hourly={hourly} />
                                <TomorrowCard
                                    cityName={cityName}
                                    tomorrow={tomorrow}
                                    currentTemp={currentTemp}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <aside className="w-full xl:w-[380px] 2xl:w-[400px] shrink-0 border-t xl:border-t-0 xl:border-l border-slate-100 bg-gray-50 p-4 sm:p-5 lg:p-5 flex flex-col gap-4 sm:gap-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-xl sm:text-2xl font-bold text-slate-900 break-words">
                            {weather?.condition || (loading ? 'Loading…' : '—')}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                            <span className="h-2 w-2 shrink-0 rounded-full bg-green-500"></span>
                            <p className="text-base sm:text-xl font-medium text-slate-800 truncate">
                                {cityName}
                            </p>
                        </div>
                    </div>
                    <p className="shrink-0 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground">
                        {currentTemp}
                    </p>
                </div>

                <SunArcCard
                    sunrise={extra?.sunrise}
                    sunset={extra?.sunset}
                />

                <UVIndexCard temperature={weather?.temperature} />

                <WeatherPrediction days={fiveDays} loading={loading} />
            </aside>
        </div>
    );
}

