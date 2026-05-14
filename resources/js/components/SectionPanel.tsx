import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SectionPanelProps = {
    children: ReactNode;
    className?: string;
    title?: string;
    tools?: ReactNode;
};

export default function SectionPanel({
    children,
    className,
    title,
    tools,
}: SectionPanelProps) {
    return (
        <div
            className={cn('bg-white rounded mb-6', className)}
            style={{
                border: '1px solid rgba(0,0,0,0.125)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
        >
            {(title || tools) && (
                <div
                    className="flex items-center justify-between px-5 py-3 border-b bg-white rounded-t"
                    style={{ borderColor: 'rgba(0,0,0,0.125)' }}
                >
                    {title && (
                        <h3 className="text-base font-medium m-0" style={{ color: 'var(--color-ink)' }}>
                            {title}
                        </h3>
                    )}
                    {tools && (
                        <div className="flex items-center gap-2">{tools}</div>
                    )}
                </div>
            )}
            <div className="px-5 py-5">{children}</div>
        </div>
    );
}
