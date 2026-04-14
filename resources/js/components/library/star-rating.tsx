interface Props {
    rating?: number;
    count?: number;
    size?: number;
}

export default function StarRating({ rating = 0, count, size = 14 }: Props) {
    const stars = Array.from({ length: 5 }, (_, i) => i + 1);

    return (
        <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
                {stars.map((star) => (
                    <svg
                        key={star}
                        width={size}
                        height={size}
                        viewBox="0 0 24 24"
                        fill={star <= Math.round(rating) ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth={1.5}
                        className={star <= Math.round(rating) ? 'star-filled' : 'star-empty'}
                    >
                        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                    </svg>
                ))}
            </div>
            {rating > 0 && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--lib-gold)' }}>
                    {rating.toFixed(1)}
                    {count !== undefined && (
                        <span style={{ color: 'rgba(245,239,224,0.4)', marginLeft: '0.25rem' }}>
                            ({count.toLocaleString()})
                        </span>
                    )}
                </span>
            )}
        </div>
    );
}
