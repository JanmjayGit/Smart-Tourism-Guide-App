// Shared 24-unit grid. The outline follows the label color in both themes.
function Glyph({ size = 20, children, ...props }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true" {...props}>
            {children}
        </svg>
    );
}

export function PlacesIcon(props) {
    return (
        <Glyph {...props}>
            <path d="M12 21.5S4.5 15 4.5 9.7a7.5 7.5 0 1 1 15 0C19.5 15 12 21.5 12 21.5Z" />
            <path d="m15.6 6.1-2.2 5-5 2.2 2.2-5z" fill="var(--chart-3)" strokeWidth="1.4" />
        </Glyph>
    );
}

export function EventsIcon(props) {
    return (
        <Glyph {...props}>
            <rect x="3" y="4.5" width="18" height="16" rx="3" />
            <path d="M7.5 2.5v4m9-4v4M3 9.5h18" />
            <path d="M7 13h2m-2 3.5h2" />
            <rect x="13" y="13" width="4.5" height="4.5" rx="1" fill="var(--chart-3)" stroke="none" />
        </Glyph>
    );
}

export function HotelIcon(props) {
    return (
        <Glyph {...props}>
            <path d="M3 20.5h18M5 20.5v-16a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
            <path d="M9 20v-5.5h6V20" fill="var(--chart-3)" />
            <path d="M9 6.5h1m4 0h1m-6 4h1m4 0h1" />
        </Glyph>
    );
}

export function WeatherIcon(props) {
    return (
        <Glyph {...props}>
            <path d="M3 10H1.5M10 3V1.5M5 5 3.8 3.8M15 5l1.2-1.2" />
            <path d="M6 12.8a5 5 0 1 1 8.9-3.6L9 14Z" fill="var(--chart-3)" stroke="none" />
            <path d="M7 20a4 4 0 1 1 .9-7.9A5.6 5.6 0 0 1 18.6 13a3.5 3.5 0 0 1 0 7Z" />
        </Glyph>
    );
}

export function EmergencyIcon(props) {
    return (
        <Glyph {...props}>
            <path d="m12 2 8 3v6c0 5-4.5 8.6-8 10.5C8.5 19.6 4 16 4 11V5z" />
            <path d="M12 8v6m-3-3h6" stroke="var(--primary)" strokeWidth="2.6" />
        </Glyph>
    );
}

export function FavoritesIcon(props) {
    return (
        <Glyph {...props}>
            <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5z" />
            <path d="M12 13.5 8.8 10a2.1 2.1 0 0 1 3.2-2.7 2.1 2.1 0 0 1 3.2 2.7z" fill="var(--primary)" stroke="none" />
        </Glyph>
    );
}

export function ContributionsIcon(props) {
    return (
        <Glyph {...props}>
            <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
            <path d="m9 15 1-4 8-8a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2l-8 8z" fill="var(--chart-3)" />
            <path d="m16 5 3 3" />
        </Glyph>
    );
}
