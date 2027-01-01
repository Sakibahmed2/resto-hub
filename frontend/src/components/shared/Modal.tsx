import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface DetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    size?: 'md' | 'lg';
    children: ReactNode;
}

export default function DetailModal({
    isOpen,
    onClose,
    title,
    subtitle,
    size = 'lg',
    children,
}: DetailModalProps) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    const maxWidth = size === 'md' ? 'max-w-xl' : 'max-w-2xl';

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="detail-modal-title"
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/70 backdrop-blur-xs"
                    />

                    {/* Modal Panel */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 10 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className={`relative z-10 flex max-h-[88vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl`}
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                            <div>
                                {subtitle && (
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                        {subtitle}
                                    </p>
                                )}
                                <h2
                                    id="detail-modal-title"
                                    className="mt-0.5 font-mono text-xl font-extrabold text-brand"
                                >
                                    {title}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modal"
                                className="rounded-lg border border-border bg-elevated p-1.5 text-secondary transition hover:border-brand/50 hover:text-ink cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Scrollable Body */}
                        <div className="overflow-y-auto p-6">{children}</div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}