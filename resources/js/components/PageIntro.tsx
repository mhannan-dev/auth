import type { ReactNode } from 'react';

type PageIntroProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
};

export default function PageIntro({
    eyebrow,
    title,
    description,
    actions,
}: PageIntroProps) {
    return (
        <div
            className="bg-white rounded mb-6"
            style={{
                border: '1px solid rgba(0,0,0,0.125)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
        >
            <div className="px-5 py-5">
                <div className="flex justify-between items-start gap-4">
                    <div>
                        {eyebrow && (
                            <p className="text-xs font-semibold uppercase tracking-wider m-0 mb-1"
                                style={{ color: 'var(--color-primary)' }}>
                                {eyebrow}
                            </p>
                        )}
                        <h3 className="text-xl font-medium m-0 mb-2" style={{ color: 'var(--color-ink)' }}>
                            {title}
                        </h3>
                        {description && (
                            <p className="text-sm m-0 leading-relaxed max-w-[720px]"
                                style={{ color: 'var(--color-muted)' }}>
                                {description}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div className="flex-shrink-0">{actions}</div>
                    )}
                </div>
            </div>
        </div>
    );
}
