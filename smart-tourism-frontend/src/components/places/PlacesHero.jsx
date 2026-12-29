import { Search, SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useState, useEffect } from 'react';

const CATEGORIES = [
    { id: null, label: 'All Places' },
    { id: 'ATTRACTION', label: 'Attractions' },
    { id: 'HISTORICAL_SITE', label: 'Historical' },
    { id: 'TEMPLE', label: 'Religious' },
    { id: 'PARK', label: 'Parks' },
    { id: 'BEACH', label: 'Beach' },
    { id: 'MOUNTAIN', label: 'Mountains' },
    { id: 'TREK', label: 'Trekking' },
    { id: 'MUSEUM', label: 'Museums' },
    { id: 'ADVENTURE_ACTIVITY', label: 'Adventure' },
    { id: 'RESTAURANT', label: 'Restaurants' },
    { id: 'CAFE', label: 'Cafes' },
    { id: 'STREET_FOOD', label: 'Street Food' },
    { id: 'SHOPPING_MALL', label: 'Shopping' },
    { id: 'OTHER', label: 'Other' },
];

export default function PlacesHero({
    searchQuery,
    onSearchChange,
    activeCategory,
    onCategoryChange,
}) {
    const reduced = useReducedMotion();
    const [isOpen, setIsOpen] = useState(false);

    const activeLabel =
        CATEGORIES.find(c => c.id === activeCategory)?.label ?? 'All Places';

    useEffect(() => {
        const handler = (e) => {
            const target = e.target;
            if (
                target.closest('.category-trigger') ||
                target.closest('.category-modal')
            ) {
                return;
            }
            setIsOpen(false);
        };

        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <section className="atlas-wrap py-7">
            <div className="max-w-4xl">
                <h1>Places</h1>
                <p className="mt-3 mb-7 text-muted-foreground">Find attractions by name or browse by category</p>
                <form onSubmit={e => e.preventDefault()} className="flex h-14 w-full items-center rounded-lg border bg-paper">
                    <Search className="w-5 h-5 ml-4 text-muted-foreground" />

                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search places"
                        className="min-w-0 flex-1 px-2 sm:px-4 bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                    />

                    <div className="w-px h-6 bg-border" />

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(prev => !prev);
                        }}
                        className="category-trigger flex items-center gap-2 px-4 h-full text-foreground"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        <span className="truncate max-w-[100px]">
                            {activeLabel}
                        </span>
                        <ChevronDown
                            className={`w-4 h-4 transition ${isOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                </form>
            </div>

            {/* Category picker */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="category-modal fixed left-1/2 top-[15dvh] -translate-x-1/2 w-[90%] max-w-2xl z-[9999]"
                        initial={reduced ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.18 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <div className="rounded-lg bg-paper shadow-lg overflow-hidden">

                            {/* Header */}
                            <div className="p-4 border-b flex justify-between">
                                <p className="font-semibold text-gray-700">
                                    Select Category
                                </p>
                                <button onClick={() => setIsOpen(false)}>
                                    <X className="w-6 h-6 text-foreground" />
                                </button>
                            </div>

                            {/* Categories */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 max-h-[55dvh] overflow-y-auto">
                                {CATEGORIES.map((cat) => {
                                    const isActive = activeCategory === cat.id;

                                    return (
                                        <button
                                            key={cat.id ?? 'all'}
                                            onClick={() => {
                                                onCategoryChange(cat.id);
                                                setIsOpen(false);
                                            }}
                                            className={`
                                                px-4 py-3 rounded-xl text-sm font-medium transition
                                                ${isActive
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-secondary border hover:border-primary'
                                                }
                                            `}
                                        >
                                            {cat.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}