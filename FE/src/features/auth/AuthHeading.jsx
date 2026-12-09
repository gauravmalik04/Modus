import Kicker from '../../components/ui/Kicker.jsx';

/** Kicker, title and subtitle at the top of each auth card. */
export default function AuthHeading({ id, kicker, title, subtitle }) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <Kicker>{kicker}</Kicker>
      <h1 id={id} className="font-display text-4xl font-extrabold leading-none tracking-heading">
        {title}
      </h1>
      <p className="text-sm text-on-surface-variant">{subtitle}</p>
    </div>
  );
}

/** Small accent link used under the forms. */
export const authLinkClass =
  'inline-flex items-center gap-1 rounded font-mono text-xs font-semibold uppercase tracking-wider text-primary transition-colors hover:text-tertiary';
