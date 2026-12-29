import TravelActivity from '@/components/dashboard/TravelActivity';
import { useState, useEffect } from 'react';
import { useWeather } from '@/hooks/useWeather';
import { Skeleton } from '@/components/ui/skeleton';
import EventsCard from '@/components/dashboard/EventsCard';
import FavoritesCard from '@/components/dashboard/FavoritesCard';
import PopularDestinations from '@/components/dashboard/PopularDestinations';
import DashboardWeatherCard from '@/components/dashboard/DashboardWeatherCard';

export default function Dashboard() {

    // Geolocation + real-time weather
    const [coords, setCoords] = useState(() => navigator.geolocation ? null : { lat: 28.6139, lon: 77.2090 });
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
                () => setCoords({ lat: 28.6139, lon: 77.2090 }) // Delhi fallback
            );
        }
    }, []);
    const { weather, loading: weatherLoading } = useWeather(coords ?? {});


    return (
        <div className="min-h-screen bg-background">

            {/* Main Content */}
            <main className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 relative z-10 pt-7">

                <div className="grid gap-6 mb-6 lg:grid-cols-[3fr_2fr]">
                    <TravelActivity />
                    <div className="min-w-0">
                        {weatherLoading || !coords ? (
                            <Skeleton className="w-full h-full min-h-64 rounded-lg" />
                        ) : (
                            <DashboardWeatherCard weather={weather} />
                        )}
                    </div>
                </div>

                {/* Events 50% + Favorites 50% */}
                <div className="grid grid-cols-1 gap-6 mb-7 lg:grid-cols-2">
                    <EventsCard />
                    <FavoritesCard />
                </div>

                {/* Popular Destinations */}
                <PopularDestinations />
            </main>


        </div>
    );
}
