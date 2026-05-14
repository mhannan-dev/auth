import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type SharedFieldProps = {
    label: string;
    error?: string;
    hint?: string;
};

type InputFieldProps = SharedFieldProps &
    InputHTMLAttributes<HTMLInputElement> & {
        as?: 'input';
    };

type TextareaFieldProps = SharedFieldProps &
    TextareaHTMLAttributes<HTMLTextAreaElement> & {
        as: 'textarea';
    };

type FormFieldProps = InputFieldProps | TextareaFieldProps;

function FieldShell({
    label,
    hint,
    error,
    children,
}: SharedFieldProps & { children: ReactNode }) {
    return (
        <div className="mb-4">
            <label className="text-sm font-medium block mb-1.5" style={{ color: 'var(--color-ink)' }}>
                {label}
            </label>
            {children}
            {error ? (
                <p className="text-[13px] mt-1 m-0 flex items-center gap-1" style={{ color: 'var(--color-danger)' }}>
                    <AlertCircle className="size-[14px]" />
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs mt-1 m-0 flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                    <Info className="size-[14px]" />
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

const baseInputStyle = {
    display: 'block',
    width: '100%',
    padding: '8px 12px',
    fontSize: '14px',
    lineHeight: 1.5,
    border: '1px solid var(--color-border)',
    borderRadius: '4px',
    outline: 'none',
    transition: 'border-color 0.15s',
};

export default function FormField(props: FormFieldProps) {
    if (props.as === 'textarea') {
        const { label, error, hint, className, as: _as, ...fieldProps } = props;

        return (
            <FieldShell label={label} error={error} hint={hint}>
                <textarea
                    {...fieldProps}
                    className={cn(className)}
                    style={{
                        ...baseInputStyle,
                        resize: 'vertical',
                        minHeight: '100px',
                    }}
                />
            </FieldShell>
        );
    }

    const { label, error, hint, className, as: _as, ...fieldProps } = props;

    return (
        <FieldShell label={label} error={error} hint={hint}>
            <input
                {...fieldProps}
                className={cn(className)}
                style={baseInputStyle}
            />
        </FieldShell>
    );
}
