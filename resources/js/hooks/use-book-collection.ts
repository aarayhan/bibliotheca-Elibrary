import { useState, useEffect, useCallback } from 'react';
import {
    getCollections,
    addToCollection,
    updateCollectionStatus,
    removeFromCollection,
} from '@/lib/api';
import type { BookCollection, BookVolume, CollectionStatus } from '@/lib/google-books';

export function useBookCollection() {
    const [collections, setCollections] = useState<BookCollection[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchCollections = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCollections();
            setCollections(data);
        } catch {
            // user not authenticated or network error
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCollections();
    }, [fetchCollections]);

    const getBookStatus = useCallback(
        (volumeId: string): CollectionStatus | null => {
            const found = collections.find((c) => c.book_volume_id === volumeId);
            return found ? found.status : null;
        },
        [collections],
    );

    const getCollectionEntry = useCallback(
        (volumeId: string): BookCollection | null => {
            return collections.find((c) => c.book_volume_id === volumeId) ?? null;
        },
        [collections],
    );

    const addBook = useCallback(
        async (book: BookVolume, status: CollectionStatus) => {
            const entry = await addToCollection(book.id, status, book);
            setCollections((prev) => {
                const exists = prev.findIndex((c) => c.book_volume_id === book.id);
                if (exists >= 0) {
                    const updated = [...prev];
                    updated[exists] = entry;
                    return updated;
                }
                return [entry, ...prev];
            });
            return entry;
        },
        [],
    );

    const updateStatus = useCallback(
        async (collectionId: number, status: CollectionStatus) => {
            const updated = await updateCollectionStatus(collectionId, status);
            setCollections((prev) =>
                prev.map((c) => (c.id === collectionId ? updated : c)),
            );
        },
        [],
    );

    const removeBook = useCallback(async (collectionId: number) => {
        await removeFromCollection(collectionId);
        setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    }, []);

    return {
        collections,
        loading,
        fetchCollections,
        getBookStatus,
        getCollectionEntry,
        addBook,
        updateStatus,
        removeBook,
    };
}
