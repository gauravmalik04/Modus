import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';
import IconButton from './IconButton.jsx';

/**
 * Small popup menu behind an icon button. `items` are
 * { label, icon, danger, onSelect }. Closes on outside click, Escape (focus
 * returns to the trigger) and after a choice; arrow keys move between items.
 * `placement="top"` opens upward, for triggers near the bottom of a clipped card.
 */
export default function Menu({ items, label = 'More actions', icon = 'more_vert', placement = 'bottom', className }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    rootRef.current?.querySelector('[role=menuitem]')?.focus();

    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const moveFocus = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const entries = [...rootRef.current.querySelectorAll('[role=menuitem]')];
    const next = entries.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    entries[(next + entries.length) % entries.length]?.focus();
  };

  return (
    <div ref={rootRef} className={cx('relative', className)}>
      <IconButton
        ref={triggerRef}
        icon={icon}
        label={label}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={moveFocus}
          className={cx(
            'absolute right-0 z-20 min-w-[10rem] rounded-lg border border-outline-variant bg-surface-container-high p-1',
            placement === 'top' ? 'bottom-full mb-1' : 'top-full mt-1',
          )}
        >
          {items.map(({ label: text, icon: itemIcon, danger = false, onSelect }) => (
            <button
              key={text}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSelect();
              }}
              className={cx(
                'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-wider transition-colors',
                danger ? 'text-error hover:bg-error-container' : 'text-on-surface hover:bg-surface-container-highest',
              )}
            >
              {itemIcon && <Icon name={itemIcon} className="text-base" />}
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
