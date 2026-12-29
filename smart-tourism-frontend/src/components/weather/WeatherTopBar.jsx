import { Search } from 'lucide-react';

export default function WeatherTopBar({ searchInput, setSearchInput, onSearch }) {
    return (
        <header className="shrink-0 border-b bg-card p-4">
            <form onSubmit={onSearch} className="relative w-full">
                <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                    aria-label="Search city"
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    placeholder="Search any city..."
                    className="w-full h-11 pl-11 pr-5 rounded-lg border bg-paper text-sm text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
            </form>
        </header>
    );
}
