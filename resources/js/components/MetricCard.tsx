import { ArrowRight } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';

type MetricCardProps = {
    label: string;
    value: string | number;
    hint?: string;
    color?: 'primary' | 'success' | 'info' | 'warning' | 'danger';
    icon?: ComponentType<SVGProps<SVGSVGElement>>;
};

const colorMap: Record<string, string> = {
    primary: '#007bff',
    success: '#28a745',
    info: '#17a2b8',
    warning: '#ffc107',
    danger: '#dc3545',
};

export default function MetricCard({ label, value, hint, color = 'primary', icon: Icon }: MetricCardProps) {
    const bg = colorMap[color] || colorMap.primary;

    return (
        <div
            className="rounded relative overflow-hidden transition-shadow hover:shadow-lg"
            style={{
                background: bg,
                color: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
            }}
        >
            <div className="px-6 py-5">
                <h3 className="text-[2rem] font-bold m-0 mb-1 text-white">{value}</h3>
                <p className="text-sm m-0" style={{ color: 'rgba(255,255,255,0.85)' }}>{label}</p>
                {hint ? (
                    <p className="text-xs mt-1 m-0" style={{ color: 'rgba(255,255,255,0.7)' }}>{hint}</p>
                ) : null}
            </div>
            {Icon && (
                <div className="absolute top-3 right-4 text-5xl opacity-15">
                    <Icon className="size-12" />
                </div>
            )}
            <div className="px-6 py-2 text-xs flex items-center gap-1.5"
                style={{ background: 'rgba(0,0,0,0.1)', color: 'rgba(255,255,255,0.85)' }}>
                <ArrowRight className="size-3" />
                More info
            </div>
        </div>
    );
}
