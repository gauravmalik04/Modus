import Card from '../../components/ui/Card.jsx';

/** Placeholder cards while playlists load. */
export default function LibrarySkeleton({ count = 3 }) {
  return Array.from({ length: count }, (_, i) => (
    <Card key={i} className="animate-pulse" aria-hidden="true">
      <div className="h-44 bg-surface-container-high" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-24 rounded bg-surface-container-high" />
        <div className="h-5 w-40 rounded bg-surface-container-high" />
        <div className="h-3 w-52 rounded bg-surface-container-high" />
      </div>
    </Card>
  ));
}
