import { useState, useEffect, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import { Search, X, BookOpen } from 'lucide-react';
import LibraryLayout from '@/layouts/library/layout';
import BookCard from '@/components/library/book-card';
import BookCardSkeleton from '@/components/library/book-card-skeleton';
import { useScrollReveal } from '@/hooks/use-scroll-reveal';
import { useBookCollection } from '@/hooks/use-book-collection';
import type { BookVolume } from '@/lib/google-books';

async function fetchSearch(query: string, maxResults = 24): Promise<{ items: BookVolume[]; total: number }> {
    try {
        const res = await fetch(`/api/library/search?q=${encodeURIComponent(query)}&maxResults=${maxResults}`, {
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return { items: [], total: 0 };
        const data = await res.json();
        return { items: data.items ?? [], total: data.totalItems ?? 0 };
    } catch {
        return { items: [], total: 0 };
    }
}

export default function SearchPage() {
    const { url } = usePage();
    const initialQuery = new URLSearchParams(url.split('?')[1] ?? '').get('q') ?? '';

    const [query, setQuery] = useState(initialQuery);
    const [inputValue, setInputValue] = useState(initialQuery);
    const [results, setResults] = useState<BookVolume[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const { getBookStatus } = useBookCollection();
    useScrollReveal();

    const doSearch = useCallback(async (q: string) => {
        if (!q.trim()) return;
        setLoading(true);
        setSearched(true);
        try {
            const { items, total } = await fetchSearch(q, 24);
            setResults(items);
            setTotal(total);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (initialQuery) doSearch(initialQuery);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setQuery(inputValue);
        doSearch(inputValue);
        window.history.replaceState({}, '', `/library/search?q=${encodeURIComponent(inputValue)}`);
    };

    return (
        <LibraryLayout title="Search — Bibliotheca">
            {/* Header */}
            <div className="mb-10">
                <p className="section-label mb-2">Explore the Archives</p>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--lib-gold-light)' }}>
                    Search Books
                </h1>
                <div className="gold-divider-sm" />
            </div>

            {/* Search form */}
            <form onSubmit={handleSubmit} className="mb-10 flex max-w-2xl items-stretch overflow-hidden rounded-lg border border-[rgba(201,168,76,0.4)] bg-[rgba(255,255,255,0.05)] transition-all focus-within:border-[rgba(201,168,76,0.8)] focus-within:shadow-[0_0_0_3px_rgba(201,168,76,0.1)]">
                <Search size={16} className="my-auto ml-4 shrink-0" style={{ color: 'rgba(201,168,76,0.6)' }} />
                <input
                    type="text"
                    className="flex-1 bg-transparent px-3 py-3 text-base outline-none placeholder:text-[rgba(245,239,224,0.35)]"
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--lib-parchment)' }}
                    placeholder="Title, author, ISBN, subject..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    autoFocus
                />
                {inputValue && (
                    <button type="button" onClick={() => setInputValue('')}
                        className="my-auto shrink-0 px-2" style={{ color: 'rgba(245,239,224,0.4)' }}>
                        <X size={14} />
                    </button>
                )}
                <button type="submit"
                    className="shrink-0 self-stretch px-6 font-mono text-xs font-bold tracking-widest uppercase transition-all"
                    style={{ background: 'linear-gradient(135deg, var(--lib-gold), var(--lib-gold-light))', color: 'var(--lib-midnight)', letterSpacing: '0.1em' }}>
                    Search
                </button>
            </form>

            {/* Results count */}
            {searched && !loading && (
                <p className="section-label mb-6">
                    {results.length > 0
                        ? `${total.toLocaleString()} results for "${query}"`
                        : `No results found for "${query}"`}
                </p>
            )}

            {/* Results grid */}
            {loading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {Array.from({ length: 12 }).map((_, i) => <BookCardSkeleton key={i} />)}
                </div>
            ) : results.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {results.map((book) => (
                        <BookCard key={book.id} book={book} status={getBookStatus(book.id)} />
                    ))}
                </div>
            ) : searched ? (
                <div className="glass-card flex flex-col items-center py-20 text-center">
                    <BookOpen size={48} style={{ color: 'rgba(201,168,76,0.3)', marginBottom: '1rem' }} />
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'rgba(245,239,224,0.5)', fontStyle: 'italic' }}>
                        No volumes found in the archives.
                    </p>
                    <p className="section-label mt-2">Try a different search term</p>
                </div>
            ) : (
                <div className="glass-card flex flex-col items-center py-20 text-center">
                    <Search size={48} style={{ color: 'rgba(201,168,76,0.2)', marginBottom: '1rem' }} />
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'rgba(245,239,224,0.4)', fontStyle: 'italic' }}>
                        Begin your search above
                    </p>
                </div>
            )}
        </LibraryLayout>
    );
}

SearchPage.layout = null;
