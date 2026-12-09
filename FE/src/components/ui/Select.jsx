import { forwardRef, useId } from 'react';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

/** Native select styled for the theme (keeps keyboard and mobile pickers). Pass <option>s as children. */
const Select = forwardRef(function Select({ id: idProp, label, className, selectClassName, children, ...rest }, ref) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          className={cx(
            'w-full appearance-none rounded-lg border border-outline-variant bg-surface-container py-2 pl-3 pr-9 font-mono text-xs uppercase tracking-wide text-on-surface transition-colors focus:border-primary',
            selectClassName,
          )}
          {...rest}
        >
          {children}
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-lg text-secondary" />
      </div>
    </div>
  );
});

export default Select;
