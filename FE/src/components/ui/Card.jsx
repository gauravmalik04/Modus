import { forwardRef } from 'react';
import { cx } from '../../lib/cx.js';

/**
 * Bordered surface: `surface-container` fill, 1px outline-variant, 8px radius.
 * `interactive` adds the hover treatment (accent border and glow) and a `group`
 * class so children can react to the hover (`group-hover:text-primary`).
 */
const Card = forwardRef(function Card({ as: Tag = 'div', interactive = false, className, ...rest }, ref) {
  return (
    <Tag
      ref={ref}
      className={cx(
        'overflow-hidden rounded-lg border border-outline-variant bg-surface-container',
        interactive && 'group cursor-pointer transition-all duration-300 hover:border-primary/60 hover:shadow-emerald-glow',
        className,
      )}
      {...rest}
    />
  );
});

export default Card;
