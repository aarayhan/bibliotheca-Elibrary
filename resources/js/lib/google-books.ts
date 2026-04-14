/**
 * Google Books API — client-side helper
 * Semua request ke Google Books diproxy melalui Laravel backend
 * agar API key aman dan CORS tidak jadi masalah.
 */

export interface BookVolume {
    id: string;
    volumeInfo: {
        title: string;
        authors?: string[];
        description?: string;
        publishedDate?: string;
        pageCount?: number;
        categories?: string[];
        averageRating?: number;
        ratingsCount?: number;
        imageLinks?: {
            thumbnail?: string;
            smallThumbnail?: string;
            medium?: string;
            large?: string;
        };
        language?: string;
        previewLink?: string;
        infoLink?: string;
        publisher?: string;
    };
    saleInfo?: {
        buyLink?: string;
    };
}

export interface BooksApiResponse {
    totalItems: number;
    items?: BookVolume[];
}

export type CollectionStatus = 'reading' | 'completed';

export interface BookCollection {
    id: number;
    user_id: number;
    book_volume_id: string;
    status: CollectionStatus;
    book_data: BookVolume | null;
    created_at: string;
    updated_at: string;
}

/** Get best available cover image */
export function getCoverImage(book: BookVolume, size: 'small' | 'medium' | 'large' = 'medium'): string {
    const links = book.volumeInfo.imageLinks;
    if (!links) return '/images/no-cover.svg';

    // Force HTTPS — Google Books returns http:// URLs
    const toHttps = (url?: string) => url
        ? url.replace('http://', 'https://').replace('&edge=curl', '')
        : undefined;

    // For large, use zoom=2 on thumbnail URL for higher resolution
    const toZoom = (url?: string, zoom = 1) => url
        ? toHttps(url)!.replace(/zoom=\d/, `zoom=${zoom}`)
        : undefined;

    if (size === 'large') {
        return toZoom(links.thumbnail, 3)
            ?? toHttps(links.large)
            ?? toHttps(links.medium)
            ?? toHttps(links.thumbnail)
            ?? '/images/no-cover.svg';
    }
    if (size === 'medium') {
        return toHttps(links.medium)
            ?? toZoom(links.thumbnail, 1)
            ?? toHttps(links.smallThumbnail)
            ?? '/images/no-cover.svg';
    }
    return toHttps(links.smallThumbnail) ?? toHttps(links.thumbnail) ?? '/images/no-cover.svg';
}

/** Format authors list */
export function formatAuthors(authors?: string[]): string {
    if (!authors || authors.length === 0) return 'Unknown Author';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return authors.join(' & ');
    return `${authors[0]} et al.`;
}

/** Extract year from publishedDate */
export function getYear(publishedDate?: string): string {
    if (!publishedDate) return 'N/A';
    return publishedDate.substring(0, 4);
}

/** Strip HTML tags from description */
export function stripHtml(html?: string): string {
    if (!html) return 'No description available.';
    return html.replace(/<[^>]*>/g, '');
}
