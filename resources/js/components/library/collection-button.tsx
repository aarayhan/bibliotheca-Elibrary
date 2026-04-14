import { useState } from 'react';
import { BookOpen, CheckCircle, Plus, Loader2, Trash2 } from 'lucide-react';
import type { BookVolume, CollectionStatus, BookCollection } from '@/lib/google-books';

interface Props {
    book: BookVolume;
    currentStatus: CollectionStatus | null;
    collectionEntry: BookCollection | null;
    onAdd: (book: BookVolume, status: CollectionStatus) => Promise<void>;
    onUpdate: (id: number, status: CollectionStatus) => Promise<void>;
    onRemove: (id: number) => Promise<void>;
    isAuthenticated: boolean;
}

export default function CollectionButton({
    book, currentStatus, collectionEntry,
    onAdd, onUpdate, onRemove, isAuthenticated,
}: Props) {
    const [loading, setLoading] = useState(false);

    const handle = async (action: () => Promise<void>) => {
        setLoading(true);
        try { await action(); } finally { setLoading(false); }
    };

    if (!isAuthenticated) {
        return (
            <a href="/login" className="btn-electric">
                <Plus size={14} /> Login to Save
            </a>
        );
    }

    if (!currentStatus) {
        return (
            <div className="flex gap-2 flex-wrap">
                <button className="btn-electric" disabled={loading}
                    onClick={() => handle(() => onAdd(book, 'reading'))}>
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <BookOpen size={14} />}
                    Reading List
                </button>
                <button className="btn-gold" disabled={loading}
                    onClick={() => handle(() => onAdd(book, 'completed'))}>
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    Mark as Read
                </button>
            </div>
        );
    }

    return (
        <div className="flex gap-2 flex-wrap items-center">
            {currentStatus === 'reading' ? (
                <>
                    <span className="badge-reading px-3 py-1.5 text-xs">
                        <BookOpen size={12} /> In Reading List
                    </span>
                    <button className="btn-gold" disabled={loading}
                        onClick={() => handle(() => onUpdate(collectionEntry!.id, 'completed'))}>
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                        Mark as Read
                    </button>
                </>
            ) : (
                <span className="badge-completed px-3 py-1.5 text-xs">
                    <CheckCircle size={12} /> Completed
                </span>
            )}
            <button className="btn-ghost-gold" disabled={loading}
                onClick={() => handle(() => onRemove(collectionEntry!.id))}>
                {loading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                Remove
            </button>
        </div>
    );
}
