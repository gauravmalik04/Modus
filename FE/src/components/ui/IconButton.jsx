import { forwardRef } from 'react';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

const SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
  xl: 'h-14 w-14',
};

const ICON_SIZES = { sm: 'text-lg', md: 'text-xl', lg: 'text-2xl', xl: 'text-4xl' };

const VARIANTS = {
  ghost: 'text-on-surface-variant hover:bg-surface-container-high hover:text-primary',
  solid: 'border border-outline-variant bg-surface-container text-on-surface hover:border-primary/50 hover:text-primary',
  primary: 'bg-primary text-on-primary shadow-emerald-subtle hover:bg-tertiary hover:shadow-emerald-glow',
  // For buttons floating over artwork
  overlay: 'border border-outline-variant bg-background/80 text-on-surface backdrop-blur-md hover:border-primary/60 hover:text-primary',
};

/** Square icon-only button. `label` is required: it becomes the accessible name and tooltip. */
const IconButton = forwardRef(function IconButton(
  { icon, label, variant = 'ghost', size = 'md', filled = false, active = false, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-lg transition-all duration-200 disabled:pointer-events-none disabled:opacity-50',
        SIZES[size],
        VARIANTS[variant],
        active && 'border-primary bg-surface-container-high text-primary',
        className,
      )}
      {...rest}
    >
      <Icon name={icon} filled={filled} className={ICON_SIZES[size]} />
    </button>
  );
});

export default IconButton;
