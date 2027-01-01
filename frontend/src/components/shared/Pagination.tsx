import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
}

export default function Pagination({
    currentPage,
    totalItems,
    pageSize,
    onPageChange,
}: PaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if (totalItems === 0) return null;

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 text-xs text-secondary sm:flex-row">
            <p>
                Showing <span className="font-semibold text-ink">{start}</span>–
                <span className="font-semibold text-ink">{end}</span> of{' '}
                <span className="font-semibold text-ink">{totalItems}</span>
            </p>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-3 py-1.5 font-medium text-ink transition hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>

                <span className="px-3 py-1.5 font-semibold text-ink tabular-nums">
                    Page {currentPage} / {totalPages}
                </span>

                <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-3 py-1.5 font-medium text-ink transition hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    );
}