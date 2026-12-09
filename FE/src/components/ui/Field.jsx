import { forwardRef, useId, useState } from 'react';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

/**
 * Labelled text input: `surface-container` fill, outline-variant border, accent
 * focus. `error` turns the border red and is announced; `hint` is helper text.
 * `icon` adds a leading glyph (e.g. search); `password` adds a show/hide toggle;
 * `mono` uses Geist Mono for data-style inputs. Without `label` it is a bare input.
 */
const Field = forwardRef(function Field(
  { id: idProp, label, hint, error, icon, password = false, mono = false, type = 'text', className, inputClassName, ...rest },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [shown, setShown] = useState(false);
  const message = error || hint;

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && <Icon name={icon} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-secondary" />}
        <input
          ref={ref}
          id={id}
          type={password ? (shown ? 'text' : 'password') : type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          className={cx(
            'w-full rounded-lg border bg-surface-container px-3 py-2.5 text-on-surface placeholder:text-secondary transition-colors focus:border-primary',
            mono ? 'font-mono text-xs' : 'text-sm',
            icon && 'pl-9',
            password && 'pr-10',
            error ? 'border-error' : 'border-outline-variant',
            inputClassName,
          )}
          {...rest}
        />
        {password && (
          <button
            type="button"
            aria-label={shown ? 'Hide password' : 'Show password'}
            onClick={() => setShown((s) => !s)}
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-secondary transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            <Icon name={shown ? 'visibility_off' : 'visibility'} className="text-lg" />
          </button>
        )}
      </div>
      {message && (
        <p id={`${id}-message`} role={error ? 'alert' : undefined} className={cx('text-xs', error ? 'text-error' : 'text-secondary')}>
          {message}
        </p>
      )}
    </div>
  );
});

export default Field;
