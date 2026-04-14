import { useState, useEffect, useRef } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, BookOpen, Calendar, Hash, Globe } from 'lucide-react';
import LibraryLayout from '@/layouts/library/layout';
import BookCard from '@/components/library/book-card';
import StarRating from '@/components/library/star-rating';
import CollectionButton from '@/components/library/collection-button';
import { useBookCollection } from '@/hooks/use-book-collection';
import { useScrollReveal } from '@/hooks/use-scroll-reveal';
import { getCoverImage, formatAuthors, getYear, stripHtml } from '@/lib/google-books';
import type { BookVolume } from '@/lib/google-books';

type PageProps = { auth: { user: { name: string } | null }; volumeId: string };

async function fetchBookDetail(volumeId: string): Promise<BookVolume | null> {
    try {
        const res = await fetch(`/api/library/books/${volumeId}`, {
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function fetchRelated(category: string, excludeId: string): Promise<BookVolume[]> {
    try {
        const res = await fetch(`/api/library/category?category=${encodeURIComponent(category)}&maxResults=7`, {
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return [];
        const data = await res.json();
        return (data.items ?? []).filter((b: BookVolume) => b.id !== excludeId).slice(0, 6);
    } catch {
        return [];
    }
}

export default function BookDetail() {
    const { auth, volumeId } = usePage<PageProps>().props;
    const [book, setBook] = useState<BookVolume | null>(null);
    const [related, setRelated] = useState<BookVolume[]>([]);
    const [loading, setLoading] = useState(true);
    const coverRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const { getBookStatus, getCollectionEntry, addBook, updateStatus, removeBook } = useBookCollection();
    useScrollReveal();

    useEffect(() => {
        setLoading(true);
        fetchBookDetail(volumeId)
            .then(async (data) => {
                if (!data) return;
                setBook(data);
                if (coverRef.current && contentRef.current) {
                    coverRef.current.style.opacity = '0';
                    coverRef.current.style.transform = 'perspective(1000px) rotateY(-20deg) translateX(-40px)';
                    contentRef.current.style.opacity = '0';
                    contentRef.current.style.transform = 'translateX(30px)';
                    setTimeout(() => {
                        if (coverRef.current) {
                            coverRef.current.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.34,1.56,0.64,1)';
                            coverRef.current.style.opacity = '1';
                            coverRef.current.style.transform = 'perspective(1000px) rotateY(0deg) translateX(0)';
                        }
                    }, 50);
                    setTimeout(() => {
                        if (contentRef.current) {
                            contentRef.current.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                            contentRef.current.style.opacity = '1';
                            contentRef.current.style.transform = 'translateX(0)';
                        }
                    }, 200);
                }
                const category = data.volumeInfo.categories?.[0]?.split('/')[0] ?? 'fiction';
                const rel = await fetchRelated(category, data.id);
                setRelated(rel);
            })
            .finally(() => setLoading(false));
    }, [volumeId]);

    if (loading) {
        return (
            <LibraryLayout title="Loading...">
                <div className="grid gap-8 md:grid-cols-[280px_1fr]">
                    <div className="skeleton aspect-[2/3] w-full rounded-lg" />
                    <div className="space-y-4">
                        <div className="skeleton h-8 w-3/4 rounded" />
                        <div className="skeleton h-4 w-1/2 rounded" />
                        <div className="skeleton h-32 w-full rounded" />
                    </div>
                </div>
            </LibraryLayout>
        );
    }

    if (!book) {
        return (
            <LibraryLayout title="Not Found">
                <div className="glass-card py-20 text-center">
                    <p style={{ fontFamily: 'var(--font-serif)', color: 'rgba(245,239,224,0.5)', fontStyle: 'italic' }}>
                        Volume not found in the archives.
                    </p>
                    <Link href="/" className="btn-ghost-gold mt-6 inline-flex">
                        <ArrowLeft size={13} /> Return Home
                    </Link>
                </div>
            </LibraryLayout>
        );
    }

    const info = book.volumeInfo;
    const cover = getCoverImage(book, 'large');
    const status = getBookStatus(book.id);
    const entry = getCollectionEntry(book.id);

    return (
        <LibraryLayout title={`${info.title} — Bibliotheca`}>
            {/* Back */}
            <Link href="/" className="btn-ghost-gold mb-8 inline-flex">
                <ArrowLeft size={13} /> Back
            </Link>

            {/* Main detail */}
            <div className="mb-16 grid gap-10 md:grid-cols-[260px_1fr]">
                {/* Cover */}
                <div ref={coverRef} className="ornament-frame">
                    <div className="overflow-hidden rounded-lg border border-[rgba(201,168,76,0.3)] shadow-2xl"
                         style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(201,168,76,0.1)' }}>
                        <img src={cover} alt={info.title}
                            className="w-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='390' viewBox='0 0 260 390'%3E%3Crect fill='%230d1120' width='260' height='390'/%3E%3Ctext fill='%23c9a84c' font-family='serif' font-size='16' x='50%25' y='50%25' text-anchor='middle'%3ENo Cover%3C/text%3E%3C/svg%3E";
                            }}
                        />
                    </div>
                    {/* Preview link */}
                    {info.previewLink && (
                        <a href={info.previewLink} target="_blank" rel="noopener noreferrer"
                            className="btn-ghost-gold mt-4 w-full justify-center">
                            <ExternalLink size={12} /> Preview on Google Books
                        </a>
                    )}
                </div>

                {/* Info */}
                <div ref={contentRef}>
                    <p className="section-label mb-2">
                        {info.categories?.[0] ?? 'General'}
                    </p>
                    <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', color: 'var(--lib-gold-light)', lineHeight: 1.2 }}>
                        {info.title}
                    </h1>
                    {info.subtitle && (
                        <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'rgba(245,239,224,0.55)', fontStyle: 'italic', marginTop: '0.25rem' }}>
                            {info.subtitle}
                        </p>
                    )}
                    <div className="gold-divider-sm" />

                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--lib-gold)', marginBottom: '1rem' }}>
                        {formatAuthors(info.authors)}
                    </p>

                    {/* Meta row */}
                    <div className="mb-6 flex flex-wrap gap-4">
                        {info.averageRating && (
                            <StarRating rating={info.averageRating} count={info.ratingsCount} />
                        )}
                        <span className="flex items-center gap-1.5 section-label">
                            <Calendar size={11} />{getYear(info.publishedDate)}
                        </span>
                        {info.pageCount && (
                            <span className="flex items-center gap-1.5 section-label">
                                <Hash size={11} />{info.pageCount} pages
                            </span>
                        )}
                        {info.language && (
                            <span className="flex items-center gap-1.5 section-label">
                                <Globe size={11} />{info.language.toUpperCase()}
                            </span>
                        )}
                    </div>

                    {/* Publisher */}
                    {info.publisher && (
                        <p className="mb-4 section-label">
                            Published by {info.publisher}
                        </p>
                    )}

                    {/* Collection buttons */}
                    <div className="mb-8">
                        <CollectionButton
                            book={book}
                            currentStatus={status}
                            collectionEntry={entry}
                            onAdd={addBook}
                            onUpdate={updateStatus}
                            onRemove={removeBook}
                            isAuthenticated={!!auth.user}
                        />
                    </div>

                    {/* Description */}
                    <div className="glass-card p-6">
                        <p className="section-label mb-3 flex items-center gap-1.5">
                            <BookOpen size={11} /> Synopsis
                        </p>
                        <p style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1rem',
                            color: 'rgba(245,239,224,0.75)',
                            lineHeight: 1.8,
                        }}>
                            {stripHtml(info.description)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Related books */}
            {related.length > 0 && (
                <section>
                    <div className="mb-6">
                        <p className="section-label">You Might Also Like</p>
                        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--lib-gold-light)', marginTop: '0.25rem' }}>
                            Recommended for You
                        </h2>
                        <div className="gold-divider-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {related.map((b) => (
                            <BookCard key={b.id} book={b} status={getBookStatus(b.id)} />
                        ))}
                    </div>
                </section>
            )}
        </LibraryLayout>
    );
}

BookDetail.layout = null;
