import { Link } from '@inertiajs/react';
import type { BookVolume } from '@/lib/google-books';
import { getCoverImage, formatAuthors, getYear } from '@/lib/google-books';
import { BookOpen, CheckCircle } from 'lucide-react';

interface Props {
    book: BookVolume;
    status?: 'reading' | 'completed' | null;
    className?: string;
}

export default function BookCard({ book, status, className = '' }: Props) {
    const cover = getCoverImage(book, 'medium');
    const title = book.volumeInfo.title;
    const authors = formatAuthors(book.volumeInfo.authors);
    const year = getYear(book.volumeInfo.publishedDate);

    return (
        <Link href={`/library/book/${book.id}`} className={`book-card block ${className}`}>
            {/* Cover */}
            <div className="relative aspect-[2/3] overflow-hidden bg-[#0d1120]">
                <img
                    src={cover}
                    alt={title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src =
                            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300' viewBox='0 0 200 300'%3E%3Crect fill='%230d1120' width='200' height='300'/%3E%3Ctext fill='%23c9a84c' font-family='serif' font-size='14' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3ENo Cover%3C/text%3E%3C/svg%3E";
                    }}
                />

                {/* Status badge */}
                {status && (
                    <div className="absolute top-2 right-2">
                        {status === 'reading' ? (
                            <span className="badge-reading">
                                <BookOpen size={8} /> Reading
                            </span>
                        ) : (
                            <span className="badge-completed">
                                <CheckCircle size={8} /> Done
                            </span>
                        )}
                    </div>
                )}

                {/* Hover overlay with futuristic info */}
                <div className="book-card-overlay">
                    <p className="book-card-overlay-title line-clamp-2">{title}</p>
                    <p className="book-card-overlay-author">{authors} · {year}</p>
                </div>
            </div>

            {/* Info below cover */}
            <div className="p-2.5">
                <p
                    className="lib-heading-sm line-clamp-1 text-sm font-semibold leading-tight"
                    style={{ fontFamily: 'var(--font-serif)' }}
                >
                    {title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-[rgba(245,239,224,0.5)]"
                   style={{ fontFamily: 'var(--font-mono)' }}>
                    {authors}
                </p>
            </div>
        </Link>
    );
}
