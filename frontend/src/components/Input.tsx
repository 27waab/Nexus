import type { InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  onIconRightClick?: () => void;
  iconRightLabel?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, optional, iconLeft, iconRight, onIconRightClick, iconRightLabel, className = '', id, ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={inputId}>
          {label} {optional && <span className="optional">(optional)</span>}
        </label>
      )}
      <div className="input-wrap">
        {iconLeft && <span className="input-icon-left">{iconLeft}</span>}
        <input
          ref={ref}
          id={inputId}
          className={[
            'input',
            iconLeft ? 'has-icon-left' : '',
            iconRight ? 'has-icon-right' : '',
            error ? 'has-error' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {iconRight && (
          onIconRightClick ? (
            <button
              type="button"
              className="input-icon-right-btn"
              onClick={onIconRightClick}
              aria-label={iconRightLabel || 'Toggle'}
              tabIndex={-1}
            >
              {iconRight}
            </button>
          ) : (
            <span className="input-icon-right" style={{ position: 'absolute', right: 12, color: '#8C929B' }}>{iconRight}</span>
          )
        )}
      </div>
      {error && <span className="field-error" id={`${inputId}-error`} role="alert">{error}</span>}
      {!error && hint && <span className="field-hint">{hint}</span>}
    </div>
  );
});
