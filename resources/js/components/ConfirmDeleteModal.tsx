import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

type ConfirmDeleteModalProps = {
    open: boolean;
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    processing?: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

export default function ConfirmDeleteModal({
    open,
    title = 'Delete record?',
    message,
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    processing = false,
    onClose,
    onConfirm,
}: ConfirmDeleteModalProps) {
    useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !processing) {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose, open, processing]);

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <button
                type="button"
                aria-label="Close delete confirmation"
                className="absolute inset-0 bg-slate-950/45"
                onClick={() => {
                    if (!processing) {
                        onClose();
                    }
                }}
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-delete-modal-title"
                className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                style={{ border: '1px solid rgba(15, 23, 42, 0.08)' }}
            >
                <div className="border-b px-6 py-5" style={{ borderColor: 'var(--color-border-soft)' }}>
                    <div className="flex items-start gap-4">
                        <div className="flex size-12 items-center justify-center rounded-full bg-red-100 text-[var(--color-danger)]">
                            <AlertTriangle className="size-6" />
                        </div>
                        <div className="space-y-1">
                            <h2 id="confirm-delete-modal-title" className="text-lg font-semibold text-slate-900">
                                {title}
                            </h2>
                            <p className="text-sm leading-6 text-slate-600">
                                {message}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 bg-slate-50 px-6 py-4">
                    <button
                        type="button"
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white"
                        onClick={onClose}
                        disabled={processing}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={cn(
                            'rounded-lg px-4 py-2 text-sm font-semibold text-white transition',
                            processing ? 'cursor-wait bg-red-400' : 'bg-[var(--color-danger)] hover:bg-red-700',
                        )}
                        onClick={onConfirm}
                        disabled={processing}
                    >
                        {processing ? 'Deleting...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
