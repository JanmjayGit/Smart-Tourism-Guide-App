import { useCallback } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';

const containerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '0.75rem',
};

const defaultCenter = { lat: 28.6139, lng: 77.2090 }; // Delhi default

const LIBRARIES = ['places'];

export default function MapView({
    markers = [],
    center = defaultCenter,
    zoom = 12,
    height = '500px',
    onMarkerClick,
    className = '',
}) {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY || '',
        libraries: LIBRARIES,
    });

    const onLoad = useCallback((map) => {
        if (markers.length > 1) {
            const bounds = new window.google.maps.LatLngBounds();
            markers.forEach((m) => {
                if (m.latitude && m.longitude) {
                    bounds.extend({ lat: m.latitude, lng: m.longitude });
                }
            });
            map.fitBounds(bounds, { padding: 60 });
        }
    }, [markers]);

    if (loadError) {
        return (
            <div
                className={`flex items-center justify-center bg-[#F5F1E8] rounded-xl border border-[#D4C4B0] ${className}`}
                style={{ height }}
            >
                <div className="text-center p-8">
                    <p className="font-display text-lg text-[#2C3333]">Map unavailable</p>
                    <p className="font-body text-sm text-[#4A5759]">Please check your connection</p>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div
                className={`flex items-center justify-center bg-[#F5F1E8] rounded-xl animate-pulse ${className}`}
                style={{ height }}
            >
                <div className="text-center">
                    <p className="font-body text-sm text-[#4A5759]">Loading map...</p>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`relative overflow-hidden rounded-xl shadow-organic ${className}`}
            style={{ height }}
        >
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={zoom}
                onLoad={onLoad}
                options={{
                    styles: [],
                    disableDefaultUI: false,
                    zoomControl: true,
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: true,
                }}
            >
                {markers.map(marker => {
                    const lat = parseFloat(marker.latitude ?? marker.lat);
                    const lng = parseFloat(marker.longitude ?? marker.lng);
                    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
                    return (
                        <MarkerF key={marker.id ?? `${lat},${lng}`} position={{ lat, lng }}
                            title={marker.name || marker.location} clickable={Boolean(onMarkerClick)}
                            onClick={() => onMarkerClick?.(marker)} />
                    );
                })}
            </GoogleMap>
        </div>
    );
}
