import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api/endpoints.js';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Field from '../components/ui/Field.jsx';
import Icon from '../components/ui/Icon.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Kicker from '../components/ui/Kicker.jsx';
import StatusBar, { Stat, StatDivider } from '../components/ui/StatusBar.jsx';
import LibrarySkeleton from '../features/library/LibrarySkeleton.jsx';
import PlaylistCard from '../features/library/PlaylistCard.jsx';
import PlaylistRow from '../features/library/PlaylistRow.jsx';
import { usePlayer, useLaunchPlayer } from '../context/PlayerContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import usePlaylists from '../hooks/usePlaylists.js';
import { filterPlaylists, libraryStats, sortPlaylists } from '../lib/library.js';
import { cx } from '../lib/cx.js';

const VIEW_KEY = 'modus_library_view';

function readView() {
  try {
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}

/** A sort/filter pill from the mockup. The active one is solid emerald. */
function FilterPill({ icon, active, disabled, title, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={disabled ? undefined : active}
      className={cx(
        'flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-xs transition-all disabled:cursor-not-allowed disabled:opacity-50',
        active
          ? 'bg-primary font-semibold text-on-primary shadow-sm'
          : 'border border-outline-variant bg-surface-container font-medium text-on-surface-variant hover:border-outline hover:bg-surface-container-high hover:text-on-surface disabled:hover:border-outline-variant disabled:hover:bg-surface-container disabled:hover:text-on-surface-variant',
      )}
    >
      <Icon name={icon} className="text-sm" />
      {children}
    </button>
  );
}

export default function LibraryPage() {
  useDocumentTitle('MODUS - Library');
  const launchPlayer = useLaunchPlayer();
  const { queue } = usePlayer();
  const { playlists, loading, error, reload, remove, createStarter } = usePlaylists();

  const [sort, setSort] = useState('recent');
  const [view, setView] = useState(readView);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [creating, setCreating] = useState(false);

  const displayed = useMemo(() => sortPlaylists(filterPlaylists(playlists, query), sort), [playlists, query, sort]);
  const stats = useMemo(() => libraryStats(playlists), [playlists]);

  function chooseView(next) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Preference just isn't remembered.
    }
  }

  async function play(playlist) {
    try {
      // The list endpoint may return song ids only; fetch the populated playlist if so.
      const populated = Array.isArray(playlist.songs) && playlist.songs.length > 0 && typeof playlist.songs[0] === 'object';
      const songs = populated ? playlist.songs : (await api.getPlaylist(playlist._id)).songs || [];
      launchPlayer(playlist, songs, 0);
    } catch (err) {
      window.alert(`Could not start playback: ${err.message}`);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await remove(pendingDelete._id);
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete playlist.');
    } finally {
      setDeleting(false);
    }
  }

  async function createStarterPlaylist() {
    setCreating(true);
    try {
      await createStarter();
    } catch (err) {
      window.alert(`Could not create starter playlist: ${err.message}`);
    } finally {
      setCreating(false);
    }
  }

  const renderItem = (playlist) => {
    const props = {
      playlist,
      index: playlists.indexOf(playlist),
      to: `/playlists/${playlist._id}`,
      onPlay: () => play(playlist),
      onDelete: () => setPendingDelete(playlist),
    };
    return view === 'list' ? <PlaylistRow key={playlist._id} {...props} /> : <PlaylistCard key={playlist._id} {...props} />;
  };

  let body;
  if (loading) {
    body = (
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        <LibrarySkeleton />
      </div>
    );
  } else if (error) {
    body = (
      <EmptyState icon="cloud_off" tone="error" title="Unable to load playlists">
        <p>{error.message}</p>
        <Button variant="secondary" icon="refresh" onClick={reload} className="mt-4">
          Try again
        </Button>
      </EmptyState>
    );
  } else if (playlists.length === 0) {
    body = (
      <EmptyState icon="queue_music" title="Your library is empty">
        <p>Create a starter playlist from the catalog, or generate a mood sequence.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button icon="add" onClick={createStarterPlaylist} loading={creating}>
            Create starter playlist
          </Button>
          <Button as={Link} to="/sequencer" variant="secondary" icon="tune">
            Open sequencer
          </Button>
        </div>
      </EmptyState>
    );
  } else if (displayed.length === 0) {
    body = (
      <EmptyState icon="search_off" title="No matches">
        <p>Nothing in your library matches “{query.trim()}”.</p>
        <Button variant="secondary" onClick={() => setQuery('')} className="mt-4">
          Clear search
        </Button>
      </EmptyState>
    );
  } else if (view === 'list') {
    body = <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">{displayed.map(renderItem)}</div>;
  } else {
    body = <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{displayed.map(renderItem)}</div>;
  }

  const nowPlaying = queue ? queue.songs[queue.index]?.name || 'Untitled' : null;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8">
      <section className="flex flex-col gap-6 border-b border-outline-variant pb-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Kicker className="mb-2.5">COLLECTION // CURATED SESSIONS</Kicker>
            <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-heading sm:text-6xl">
              STORED
              <br />
              <span className="text-primary">SESSIONS</span>
            </h1>
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Field
              icon="search"
              mono
              type="search"
              aria-label="Search playlists"
              placeholder="Search playlists, tags & moods..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-[280px]"
            />
            <Button as={Link} to="/sequencer" icon="add">
              Generate Mix
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <FilterPill icon="schedule" active={sort === 'recent'} onClick={() => setSort('recent')} title="Newest first">
              Latest Flows [{loading ? '…' : playlists.length}]
            </FilterPill>
            <FilterPill icon="favorite" disabled title="Coming soon">
              Pinned Sets
            </FilterPill>
            <FilterPill icon="tune" active={sort === 'mood'} onClick={() => setSort('mood')} title="Highest mood score first">
              Mellow Spectrum
            </FilterPill>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
            <span>View:</span>
            <IconButton icon="grid_view" variant="solid" size="sm" label="Grid view" active={view === 'grid'} aria-pressed={view === 'grid'} onClick={() => chooseView('grid')} />
            <IconButton icon="format_list_bulleted" variant="solid" size="sm" label="List view" active={view === 'list'} aria-pressed={view === 'list'} onClick={() => chooseView('list')} />
          </div>
        </div>
      </section>

      {body}

      {!loading && !error && playlists.length > 0 && (
        <StatusBar className="mt-4">
          <div className="flex flex-wrap items-center gap-3">
            <Stat label="Playlists" value={stats.playlists} live />
            <StatDivider />
            <Stat label="Tracks" value={stats.tracks} />
            <StatDivider />
            <Stat label="Runtime" value={stats.runtime} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Stat label="Player" value={nowPlaying ?? 'Idle'} accent={Boolean(nowPlaying)} />
            <Button as={Link} to="/sequencer" variant="ghost" size="sm" iconRight="arrow_forward" className="normal-case">
              Open sequencer
            </Button>
          </div>
        </StatusBar>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete playlist"
        message={pendingDelete ? `Are you sure you want to delete "${pendingDelete.name}"?` : ''}
        confirmLabel="Delete"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          setPendingDelete(null);
          setDeleteError(null);
        }}
      />
    </div>
  );
}
