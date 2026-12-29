import PlaceCard from '../cards/PlaceCard';
import PlaceCardSkeleton from './PlaceCardSkeleton';

export default function PlacesGrid({ places, loading, onToggleFavorite }) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, index) => (
                    <div
                        key={index}
                        className="animate-fadeIn"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <PlaceCardSkeleton />
                    </div>
                ))}
            </div>
        );
    }

    if (places.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <h3 className="text-lg font-semibold mb-1">
                    No places found
                </h3>
                <p className="font-outfit text-gray-600 text-center max-w-md">
                    Try a different name or category.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {places.map((place, index) => (
                <div
                    key={place.id}
                    className="animate-fadeIn"
                    style={{ animationDelay: `${index * 100}ms` }}
                >
                    <PlaceCard place={place} onToggleFavorite={onToggleFavorite} />
                </div>
            ))}
        </div>
    );
}
