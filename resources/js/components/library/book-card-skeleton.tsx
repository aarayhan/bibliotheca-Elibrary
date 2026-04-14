export default function BookCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-lg border border-[rgba(201,168,76,0.15)]">
            <div className="skeleton aspect-[2/3] w-full" />
            <div className="p-2.5 space-y-1.5">
                <div className="skeleton h-3.5 w-4/5 rounded" />
                <div className="skeleton h-2.5 w-3/5 rounded" />
            </div>
        </div>
    );
}
