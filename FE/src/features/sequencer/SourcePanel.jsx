import Card from '../../components/ui/Card.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import Select from '../../components/ui/Select.jsx';
import { cx } from '../../lib/cx.js';
import { minutesAndSeconds } from './algorithms.js';

/** Left panel: pick the source playlist and browse/select its songs. */
export default function SourcePanel({ playlists, playlistId, playlistName, songs, loading, selectedSongId, onSelectPlaylist, onSelectSong }) {
  return (
    <Card as="section" aria-label="Source playlist" className="flex min-h-[26rem] flex-col lg:min-h-0">
      <div className="flex flex-col gap-4 border-b border-outline-variant p-4">
        <div className="flex flex-col gap-1.5">
          <Kicker pulse={false}>SOURCE</Kicker>
          <h2 className="truncate font-display text-xl font-bold tracking-heading">{playlistName}</h2>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
            {loading ? 'Loading tracks...' : `${songs.length} tracks • ${minutesAndSeconds(songs)}`}
          </p>
        </div>
        <Select aria-label="Select source playlist" value={playlistId ?? ''} onChange={(e) => onSelectPlaylist(e.target.value)}>
          {playlists.length === 0 && <option value="">Loading playlists...</option>}
          {playlists.map((p) => (
            <option key={p._id || p.id} value={p._id || p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading && (
          <div className="flex animate-pulse flex-col gap-2" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-14 rounded-lg bg-surface-container-high" />
            ))}
          </div>
        )}
        {!loading && songs.length === 0 && <p className="p-6 text-center font-mono text-xs uppercase tracking-wider text-on-surface-variant">No songs found</p>}
        <div className="flex flex-col gap-1">
          {songs.map((song, index) => {
            const id = song._id || song.id || index;
            const bpm = song.features?.bpm;
            const selected = selectedSongId === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectSong(song, id)}
                className={cx(
                  'flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
                  selected ? 'border-primary/60 bg-surface-container-high' : 'border-transparent hover:border-outline-variant hover:bg-surface-container-high',
                )}
              >
                <span className="flex min-w-0 flex-col">
                  <span className={cx('truncate text-sm font-semibold', selected ? 'text-primary' : 'text-on-surface')}>{song.name || 'Unknown Song'}</span>
                  <span className="truncate text-xs text-on-surface-variant">{song.artist || 'Unknown Artist'}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-secondary">{typeof bpm === 'number' ? `${bpm.toFixed(0)} BPM` : 'BPM N/A'}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
