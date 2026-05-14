import { useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { AlertCircle, Eye, EyeOff, Info } from 'lucide-react';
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
    const [showPassword, setShowPassword] = useState(false);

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
    const isPasswordField = fieldProps.type === 'password';

    return (
        <FieldShell label={label} error={error} hint={hint}>
            {isPasswordField ? (
                <div style={{ display: 'flex' }}>
                    <input
                        {...fieldProps}
                        type={showPassword ? 'text' : 'password'}
                        className={cn(className)}
                        style={{
                            ...baseInputStyle,
                            borderTopRightRadius: 0,
                            borderBottomRightRadius: 0,
                            borderRight: 'none',
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        tabIndex={-1}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 12px',
                            border: '1px solid var(--color-border)',
                            borderTopRightRadius: '4px',
                            borderBottomRightRadius: '4px',
                            background: '#fff',
                            color: 'var(--color-muted)',
                            cursor: 'pointer',
                        }}
                    >
                        {showPassword ? (
                            <EyeOff className="size-[16px]" />
                        ) : (
                            <Eye className="size-[16px]" />
                        )}
                    </button>
                </div>
            ) : (
                <input
                    {...fieldProps}
                    className={cn(className)}
                    style={baseInputStyle}
                />
            )}
        </FieldShell>
    );
}
