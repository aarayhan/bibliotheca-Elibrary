import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { Search, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';
import LibraryLayout from '@/layouts/library/layout';
import BookCard from '@/components/library/book-card';
import BookCardSkeleton from '@/components/library/book-card-skeleton';
import { useBookCollection } from '@/hooks/use-book-collection';
import type { BookVolume } from '@/lib/google-books';

const CATEGORIES = [
    { key: 'fiction',    label: 'Fiction' },
    { key: 'history',    label: 'History' },
    { key: 'science',    label: 'Science' },
    { key: 'philosophy', label: 'Philosophy' },
    { key: 'biography',  label: 'Biography' },
    { key: 'technology', label: 'Technology' },
];

async function fetchCategory(category: string, maxResults = 12): Promise<BookVolume[]> {
    try {
        const res = await fetch(
            `/api/library/category?category=${encodeURIComponent(category)}&maxResults=${maxResults}`,
            { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } },
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data.items ?? [];
    } catch {
        return [];
    }
}

export default function Home() {
    const [activeCategory, setActiveCategory] = useState('fiction');
    const [categoryBooks, setCategoryBooks]   = useState<BookVolume[]>([]);
    const [popularBooks, setPopularBooks]     = useState<BookVolume[]>([]);
    const [loadingCategory, setLoadingCategory] = useState(true);
    const [loadingPopular, setLoadingPopular]   = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const { getBookStatus } = useBookCollection();

    useEffect(() => {
        setLoadingPopular(true);
        fetchCategory('bestseller', 8)
            .then(setPopularBooks)
            .finally(() => setLoadingPopular(false));
    }, []);

    useEffect(() => {
        setLoadingCategory(true);
        setCategoryBooks([]);
        fetchCategory(activeCategory, 12)
            .then(setCategoryBooks)
            .finally(() => setLoadingCategory(false));
    }, [activeCategory]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim())
            window.location.href = `/library/search?q=${encodeURIComponent(searchQuery.trim())}`;
    };

    return (
        <LibraryLayout title="Home — Bibliotheca">
            {/* ── Hero ── */}
            <section className="relative mb-16 py-16 text-center">
                <div className="absolute inset-0 -z-10 flex items-center justify-center">
                    <div style={{ width: '600px', height: '300px', background: 'radial-gradient(ellipse, rgba(74,14,26,0.3) 0%, transparent 70%)', filter: 'blur(40px)' }} />
                </div>
                <p className="section-label mb-4">Welcome to</p>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem,6vw,4.5rem)', color: 'var(--lib-gold-light)', lineHeight: 1.1 }}>
                    Bibliotheca
                </h1>
                <div className="gold-divider mx-auto my-4" style={{ width: '120px' }} />
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.15rem', color: 'rgba(245,239,224,0.65)', maxWidth: '520px', margin: '0 auto 2.5rem', fontStyle: 'italic' }}>
                    A timeless library for the modern reader. Discover, collect, and track your literary journey.
                </p>
                <form onSubmit={handleSearch} className="mx-auto flex max-w-xl items-stretch overflow-hidden rounded-lg border border-[rgba(201,168,76,0.4)] bg-[rgba(255,255,255,0.05)] transition-all focus-within:border-[rgba(201,168,76,0.8)] focus-within:shadow-[0_0_0_3px_rgba(201,168,76,0.1)]">
                    <Search size={16} className="my-auto ml-4 shrink-0" style={{ color: 'rgba(201,168,76,0.6)' }} />
                    <input
                        type="text"
                        className="flex-1 bg-transparent px-3 py-3 text-base outline-none placeholder:text-[rgba(245,239,224,0.35)]"
                        style={{ fontFamily: 'var(--font-body)', color: 'var(--lib-parchment)' }}
                        placeholder="Search books, authors, genres..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button type="submit"
                        className="shrink-0 self-stretch px-6 font-mono text-xs font-bold uppercase tracking-widest transition-all"
                        style={{ background: 'linear-gradient(135deg, var(--lib-gold), var(--lib-gold-light))', color: 'var(--lib-midnight)', letterSpacing: '0.1em' }}>
                        Search
                    </button>
                </form>
            </section>

            {/* ── Trending ── */}
            <section className="mb-16">
                <div className="mb-6 flex items-end justify-between">
                    <div>
                        <p className="section-label flex items-center gap-1.5"><TrendingUp size={11} /> Popular Now</p>
                        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--lib-gold-light)', marginTop: '0.25rem' }}>Trending Books</h2>
                        <div className="gold-divider-sm" />
                    </div>
                    <Link href="/library/search?q=bestseller" className="btn-ghost-gold hidden sm:flex">
                        View All <ChevronRight size={13} />
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
                    {loadingPopular
                        ? Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)
                        : popularBooks.length > 0
                            ? popularBooks.map((book) => <BookCard key={book.id} book={book} status={getBookStatus(book.id)} />)
                            : <p className="col-span-full py-8 text-center section-label opacity-50">Could not load books.</p>
                    }
                </div>
            </section>

            {/* ── Curated Collections ── */}
            <section className="mb-16">
                <div className="mb-6">
                    <p className="section-label flex items-center gap-1.5"><Sparkles size={11} /> Browse by Genre</p>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--lib-gold-light)', marginTop: '0.25rem' }}>Curated Collections</h2>
                    <div className="gold-divider-sm" />
                </div>
                <div className="mb-8 flex flex-wrap gap-2">
                    {CATEGORIES.map(({ key, label }) => (
                        <button key={key} className={`category-pill ${activeCategory === key ? 'active' : ''}`}
                            onClick={() => setActiveCategory(key)}>
                            {label}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {loadingCategory
                        ? Array.from({ length: 12 }).map((_, i) => <BookCardSkeleton key={i} />)
                        : categoryBooks.length > 0
                            ? categoryBooks.map((book) => <BookCard key={book.id} book={book} status={getBookStatus(book.id)} />)
                            : <p className="col-span-full py-8 text-center section-label opacity-50">No books found.</p>
                    }
                </div>
            </section>
        </LibraryLayout>
    );
}

Home.layout = null;
