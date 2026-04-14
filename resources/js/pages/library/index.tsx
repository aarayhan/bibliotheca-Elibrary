import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { BookOpen, CheckCircle, Trash2, Library, Loader2 } from 'lucide-react';
import LibraryLayout from '@/layouts/library/layout';
import StarRating from '@/components/library/star-rating';
import { useBookCollection } from '@/hooks/use-book-collection';
import { getCoverImage, formatAuthors, getYear } from '@/lib/google-books';
import type { BookCollection, BookVolume } from '@/lib/google-books';

type Tab = 'all' | 'reading' | 'completed';

// Fetch book detail jika book_data null
async function fetchBookData(volumeId: string): Promise<BookVolume | null> {
    try {
        const res = await fetch(`/api/library/books/${volumeId}`, {
            headers: { Accept: 'application/json' },
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

export default function MyLibrary() {
    const [activeTab, setActiveTab] = useState<Tab>('all');
    const [removingId, setRemovingId] = useState<number | null>(null);
    const [bookDataMap, setBookDataMap] = useState<Record<string, BookVolume>>({});
    const { collections, loading, removeBook, updateStatus } = useBookCollection();

    // Fetch book_data untuk koleksi yang tidak punya cache
    useEffect(() => {
        const missing = collections.filter((c) => !c.book_data && !bookDataMap[c.book_volume_id]);
        missing.forEach(async (c) => {
            const data = await fetchBookData(c.book_volume_id);
            if (data) {
                setBookDataMap((prev) => ({ ...prev, [c.book_volume_id]: data }));
            }
        });
    }, [collections]);

    const getBook = (c: BookCollection): BookVolume | null =>
        c.book_data ?? bookDataMap[c.book_volume_id] ?? null;

    const filtered = collections.filter((c) =>
        activeTab === 'all' ? true : c.status === activeTab
    );

    const readingCount   = collections.filter((c) => c.status === 'reading').length;
    const completedCount = collections.filter((c) => c.status === 'completed').length;

    const handleRemove = async (c: BookCollection) => {
        setRemovingId(c.id);
        try { await removeBook(c.id); } finally { setRemovingId(null); }
    };

    return (
        <LibraryLayout title="My Library — Bibliotheca">
            {/* Header */}
            <div className="mb-10">
                <p className="section-label mb-2 flex items-center gap-1.5">
                    <Library size={11} /> Personal Collection
                </p>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--lib-gold-light)' }}>
                    My Library
                </h1>
                <div className="gold-divider-sm" />
            </div>

            {/* Stats */}
            <div className="mb-8 grid max-w-lg grid-cols-3 gap-4">
                {[
                    { label: 'Total Books', value: collections.length, color: 'var(--lib-parchment)' },
                    { label: 'Reading',     value: readingCount,       color: 'var(--lib-electric)' },
                    { label: 'Completed',   value: completedCount,     color: 'var(--lib-gold)' },
                ].map(({ label, value, color }) => (
                    <div key={label} className="glass-card p-4 text-center">
                        <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', color, lineHeight: 1 }}>
                            {value}
                        </p>
                        <p className="section-label mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="mb-8 flex gap-2">
                {(['all', 'reading', 'completed'] as Tab[]).map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`category-pill ${activeTab === tab ? 'active' : ''}`}>
                        {tab === 'all' ? 'All' : tab === 'reading' ? 'Reading' : 'Completed'}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader2 size={32} className="animate-spin" style={{ color: 'var(--lib-gold)' }} />
                </div>
            )}

            {/* Empty state */}
            {!loading && filtered.length === 0 && (
                <div className="glass-card flex flex-col items-center py-20 text-center">
                    <BookOpen size={48} style={{ color: 'rgba(201,168,76,0.25)', marginBottom: '1rem' }} />
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'rgba(245,239,224,0.4)', fontStyle: 'italic' }}>
                        {activeTab === 'all' ? 'Your library is empty.' : `No ${activeTab} books yet.`}
                    </p>
                    <Link href="/" className="btn-gold mt-6">Discover Books</Link>
                </div>
            )}

            {/* Collection list */}
            {!loading && filtered.length > 0 && (
                <div className="space-y-3">
                    {filtered.map((c) => {
                        const book = getBook(c);

                        // Skeleton saat book_data masih di-fetch
                        if (!book) return (
                            <div key={c.id} className="glass-card flex items-center gap-4 p-4">
                                <div className="skeleton h-20 w-14 shrink-0 rounded" />
                                <div className="flex-1 space-y-2">
                                    <div className="skeleton h-4 w-3/4 rounded" />
                                    <div className="skeleton h-3 w-1/2 rounded" />
                                </div>
                            </div>
                        );

                        const info   = book.volumeInfo;
                        const cover  = getCoverImage(book, 'small');

                        return (
                            <div key={c.id} className="glass-card flex items-center gap-4 p-4 transition-all">
                                {/* Cover */}
                                <Link href={`/library/book/${c.book_volume_id}`} className="shrink-0">
                                    <img src={cover} alt={info.title}
                                        className="h-20 w-14 rounded object-cover"
                                        style={{ border: '1px solid rgba(201,168,76,0.2)' }}
                                        onError={(e) => { (e.target as HTMLImageElement).style.background = '#0d1120'; }}
                                    />
                                </Link>

                                {/* Info */}
                                <div className="min-w-0 flex-1">
                                    <Link href={`/library/book/${c.book_volume_id}`}>
                                        <h3 className="line-clamp-1 hover:underline"
                                            style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--lib-parchment)' }}>
                                            {info.title}
                                        </h3>
                                    </Link>
                                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--lib-gold)', marginTop: '0.2rem' }}>
                                        {formatAuthors(info.authors)} · {getYear(info.publishedDate)}
                                    </p>
                                    {info.averageRating && (
                                        <div className="mt-1">
                                            <StarRating rating={info.averageRating} size={11} />
                                        </div>
                                    )}
                                </div>

                                {/* Status + actions */}
                                <div className="flex shrink-0 items-center gap-2">
                                    {c.status === 'reading' ? (
                                        <span className="badge-reading hidden sm:flex">
                                            <BookOpen size={9} /> Reading
                                        </span>
                                    ) : (
                                        <span className="badge-completed hidden sm:flex">
                                            <CheckCircle size={9} /> Done
                                        </span>
                                    )}

                                    {c.status === 'reading' && (
                                        <button onClick={() => updateStatus(c.id, 'completed')}
                                            className="btn-gold py-1 px-2.5 text-xs">
                                            <CheckCircle size={11} />
                                            <span className="hidden sm:inline">Done</span>
                                        </button>
                                    )}

                                    <button onClick={() => handleRemove(c)}
                                        disabled={removingId === c.id}
                                        className="btn-ghost-gold py-1 px-2.5 text-xs"
                                        style={{ color: 'rgba(239,68,68,0.7)', borderColor: 'rgba(239,68,68,0.3)' }}>
                                        {removingId === c.id
                                            ? <Loader2 size={11} className="animate-spin" />
                                            : <Trash2 size={11} />
                                        }
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </LibraryLayout>
    );
}

MyLibrary.layout = null;
