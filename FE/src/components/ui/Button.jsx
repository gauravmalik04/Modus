import { forwardRef } from 'react';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';
import Spinner from './Spinner.jsx';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg font-mono font-semibold uppercase tracking-wider select-none transition-all duration-200 disabled:pointer-events-none disabled:opacity-50';

const SIZES = {
  sm: 'px-3 py-1.5 text-[11px]',
  md: 'px-4 py-2.5 text-xs',
  lg: 'px-5 py-3 text-sm',
};

const VARIANTS = {
  primary: 'bg-primary text-on-primary font-bold shadow-emerald-subtle hover:bg-tertiary hover:shadow-emerald-glow',
  secondary:
    'border border-outline-variant bg-surface-container text-on-surface hover:border-primary/50 hover:bg-surface-container-high hover:text-primary',
  ghost: 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
  danger: 'border border-error/40 bg-error-container text-on-error-container hover:border-error',
};

/**
 * Themed button. `as` renders another element (e.g. react-router's Link) with
 * the same look. `icon` / `iconRight` take a Material Symbols name; `loading`
 * swaps the icon for a spinner and disables the button.
 */
const Button = forwardRef(function Button(
  { as: Tag = 'button', variant = 'primary', size = 'md', icon, iconRight, loading = false, disabled = false, className, type, children, ...rest },
  ref,
) {
  const isButton = Tag === 'button';
  const iconSize = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <Tag
      ref={ref}
      type={isButton ? (type ?? 'button') : undefined}
      disabled={isButton ? disabled || loading : undefined}
      aria-disabled={!isButton && disabled ? 'true' : undefined}
      aria-busy={loading || undefined}
      className={cx(BASE, SIZES[size], VARIANTS[variant], className)}
      {...rest}
    >
      {loading ? <Spinner className="h-3.5 w-3.5" /> : icon && <Icon name={icon} className={iconSize} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} className={iconSize} />}
    </Tag>
  );
});

export default Button;
