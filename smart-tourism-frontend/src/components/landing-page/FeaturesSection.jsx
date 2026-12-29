import { Link } from 'react-router-dom';

const features = [
    ['Places', 'Browse landmarks, parks and museums', '/places'],
    ['Hotels', 'Compare room types and nightly prices', '/hotels'],
    ['Events', 'Check what’s on during your stay', '/events'],
    ['Directions', 'Plan a route from your location', '/map'],
    ['Emergency services', 'Find hospitals and local contacts', '/emergency'],
    ['Weather', 'Check forecasts and air quality', '/weather'],
];

export default function FeaturesSection() {
    return (
        <section className="atlas-section bg-paper">
            <div className="atlas-wrap">
                <h2>Explore by task</h2>
                <div className="mt-7 grid gap-x-7 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(([title, desc, href]) => (
                        <Link key={href} to={href} className="group border-t py-4">
                            <h3 className="flex justify-between font-bold group-hover:underline">
                                {title}<span aria-hidden="true">↗</span>
                            </h3>
                            <p className="mt-1 text-muted-foreground">{desc}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
