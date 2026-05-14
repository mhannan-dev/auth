import type { ComponentType } from 'react';

type MetricCardProps = {
    label: string;
    value: string | number;
    hint?: string;
    color?: 'primary' | 'success' | 'info' | 'warning' | 'danger';
    icon?: string | ComponentType<{ className?: string }>;
};

const colorMap: Record<
    NonNullable<MetricCardProps['color']>,
    { box: string; icon: string; strip: string }
> = {
    primary: {
        box: 'from-blue-600 to-blue-700',
        icon: 'bg-white/14 text-white/85',
        strip: 'bg-black/12 text-white/80',
    },
    success: {
        box: 'from-emerald-500 to-emerald-600',
        icon: 'bg-white/14 text-white/85',
        strip: 'bg-black/12 text-white/80',
    },
    info: {
        box: 'from-sky-500 to-cyan-600',
        icon: 'bg-white/14 text-white/85',
        strip: 'bg-black/12 text-white/80',
    },
    warning: {
        box: 'from-amber-400 to-orange-500',
        icon: 'bg-white/18 text-white/90',
        strip: 'bg-black/10 text-white/80',
    },
    danger: {
        box: 'from-rose-500 to-red-600',
        icon: 'bg-white/14 text-white/85',
        strip: 'bg-black/12 text-white/80',
    },
};

export default function MetricCard({
    label,
    value,
    hint,
    color = 'primary',
    icon = 'fas fa-chart-bar',
}: MetricCardProps) {
    const colors = colorMap[color];
    const IconComponent = typeof icon === 'string' ? null : icon;
    const iconClassName = typeof icon === 'string' ? icon : 'fas fa-chart-bar';

    return (
        <div
            className={`small-box group bg-gradient-to-br ${colors.box} relative text-white`}
        >
            <div className="relative flex items-start justify-between gap-4 px-5 py-5">
                <div>
                    <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
                    <p className="mt-1 text-sm text-white/85">{label}</p>
                    {hint ? (
                        <p className="mt-1 text-xs text-white/70">{hint}</p>
                    ) : null}
                </div>

                <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-lg transition duration-300 group-hover:scale-110 ${colors.icon}`}
                >
                    {IconComponent ? (
                        <IconComponent className="h-7 w-7" />
                    ) : (
                        <i className={iconClassName} />
                    )}
                </div>
            </div>

            <div
                className={`flex items-center justify-between px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] ${colors.strip}`}
            >
                <span>Summary</span>
                <i className="fas fa-arrow-right text-[10px]" />
            </div>
        </div>
    );
}
