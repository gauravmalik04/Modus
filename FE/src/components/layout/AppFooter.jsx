const LINKS = ['Documentation', 'API', 'Status', 'Privacy'];

/** Footer for signed-in pages. */
export default function AppFooter() {
  return (
    <footer className="mt-16 border-t border-outline-variant bg-surface text-on-surface-variant">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 py-12 md:flex-row">
        <div className="flex flex-col items-center gap-1 md:items-start">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary-container font-display text-xs font-bold text-on-primary-container">M</div>
            <span className="font-display text-xl font-bold tracking-tight text-on-surface">MODUS</span>
          </div>
          <p className="mt-1 text-center font-mono text-xs text-secondary md:text-left">Generative Algorithmic Sound Design Architecture</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-8 font-mono text-xs uppercase tracking-widest">
          {LINKS.map((label) => (
            <a key={label} href="#" className="rounded transition-colors hover:text-primary">
              {label}
            </a>
          ))}
        </nav>

        <div className="text-center font-mono text-xs text-secondary md:text-right">
          © {new Date().getFullYear()} MODUS. PRECISION IN ORDER.
        </div>
      </div>
    </footer>
  );
}
