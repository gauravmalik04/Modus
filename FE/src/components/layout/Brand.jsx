import { Link } from 'react-router-dom';

/** The M tile with "MODUS / ACOUSTIC LAB", linking to `to`. Shared by every top bar. */
export default function Brand({ to = '/', title }) {
  return (
    <Link to={to} title={title} className="group flex items-center gap-3 rounded-lg">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-high font-display text-lg font-extrabold text-primary transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
        M
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-xl font-bold tracking-tight text-on-surface transition-colors group-hover:text-primary">MODUS</span>
        <span className="mt-1 font-mono text-[11px] uppercase tracking-widest text-on-surface-variant">Acoustic Lab</span>
      </div>
    </Link>
  );
}
