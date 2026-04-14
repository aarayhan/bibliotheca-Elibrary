/**
 * Axios instance + API helpers untuk eLibrary
 */
import axios from 'axios';
import type { BooksApiResponse, BookVolume, BookCollection, CollectionStatus } from './google-books';

const api = axios.create({
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json',
    },
    withCredentials: true,
});

// Attach CSRF token from meta tag
api.interceptors.request.use((config) => {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (token) config.headers['X-CSRF-TOKEN'] = token;
    return config;
});

// ── Google Books (via Laravel proxy) ──────────────────────────────

export async function searchBooks(query: string, maxResults = 20): Promise<BooksApiResponse> {
    const { data } = await api.get('/api/library/search', { params: { q: query, maxResults } });
    return data;
}

export async function getBooksByCategory(category: string, maxResults = 12): Promise<BooksApiResponse> {
    const { data } = await api.get('/api/library/category', { params: { category, maxResults } });
    return data;
}

export async function getBookDetails(volumeId: string): Promise<BookVolume> {
    const { data } = await api.get(`/api/library/books/${volumeId}`);
    return data;
}

// ── User Collections ──────────────────────────────────────────────

export async function getCollections(): Promise<BookCollection[]> {
    const { data } = await api.get('/api/library/collections');
    return data;
}

export async function addToCollection(
    bookVolumeId: string,
    status: CollectionStatus,
    bookData: BookVolume,
): Promise<BookCollection> {
    const { data } = await api.post('/api/library/collections', {
        book_volume_id: bookVolumeId,
        status,
        book_data: bookData,
    });
    return data;
}

export async function updateCollectionStatus(
    collectionId: number,
    status: CollectionStatus,
): Promise<BookCollection> {
    const { data } = await api.patch(`/api/library/collections/${collectionId}`, { status });
    return data;
}

export async function removeFromCollection(collectionId: number): Promise<void> {
    await api.delete(`/api/library/collections/${collectionId}`);
}

export default api;
