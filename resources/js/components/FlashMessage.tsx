import { useEffect, useState } from 'react';
import { CheckCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type FlashMessageProps = {
    message?: string | null;
    className?: string;
};

export default function FlashMessage({ message, className }: FlashMessageProps) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        setDismissed(false);
    }, [message]);

    useEffect(() => {
        if (!message) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            setDismissed(true);
        }, 3000);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [message]);

    if (!message || dismissed) {
        return null;
    }

    return (
        <div
            className={cn(
                'flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm',
                className,
            )}
            role="status"
            aria-live="polite"
        >
            <div className="flex min-w-0 items-start gap-3">
                <CheckCircle className="mt-0.5 size-[18px] shrink-0" />
                <span className="min-w-0">{message}</span>
            </div>
            <button
                type="button"
                onClick={() => setDismissed(true)}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-700 transition hover:bg-emerald-100 hover:text-emerald-900"
                aria-label="Dismiss message"
            >
                <X className="size-4" />
            </button>
        </div>
    );
}
