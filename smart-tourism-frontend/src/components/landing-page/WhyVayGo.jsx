export default function WhyVayGo() {
    return (
        <section className="atlas-section bg-card">
            <div className="atlas-wrap grid gap-7 md:grid-cols-2">
                <h2>From a saved place<br />to a booked stay</h2>
                <ol className="divide-y">
                    {[
                        ['Save a shortlist', 'Keep places in Favorites and compare nearby hotels.'],
                        ['Choose a date', 'Check the event calendar, local forecast and available rooms.'],
                        ['Get there', 'Open directions from a listing and find emergency contacts along the way.'],
                    ].map(([title, text], index) => (
                        <li key={title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                            <span className="font-bold tabular-nums text-muted-foreground">0{index + 1}</span>
                            <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-muted-foreground">{text}</p></div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
