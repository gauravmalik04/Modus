import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as api from '../api/endpoints.js';
import AppNavbar from '../components/layout/AppNavbar.jsx';
import EnginePanel from '../features/sequencer/EnginePanel.jsx';
import ExportModal from '../features/sequencer/ExportModal.jsx';
import PreviewPanel from '../features/sequencer/PreviewPanel.jsx';
import SourcePanel from '../features/sequencer/SourcePanel.jsx';
import { prettyAlgorithm } from '../features/sequencer/algorithms.js';
import usePlaylist from '../hooks/usePlaylist.js';
import usePlaylists from '../hooks/usePlaylists.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { isDefaultPlaylist } from '../lib/defaultPlaylist.js';
import { PlaylistSequencer } from '../lib/sequencer/PlaylistSequencer.js';

const SAVED_FLASH_MS = 2000;
const REDIRECT_AFTER_SAVE_MS = 800;

/** State for one source playlist. Remounted (via `key`) when the source changes, which resets the preview. */
function SequencerWorkspace({ algorithm, onAlgorithm, playlists, playlistId, playlist, songs, loading, onSelectPlaylist }) {
  const navigate = useNavigate();

  const [view, setView] = useState('idle'); // 'idle' | 'song' | 'loading' | 'sequence'
  const [selectedSong, setSelectedSong] = useState(null);
  const [sequence, setSequence] = useState([]);
  const [sequenceId, setSequenceId] = useState(0);
  // The algorithm the shown sequence was generated with. The picker can move on without invalidating it.
  const [generatedWith, setGeneratedWith] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const latestRequest = useRef(0);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const sourceName = playlist?.name || 'Dummy Playlist';

  async function generate() {
    if (songs.length === 0) {
      window.alert('No songs loaded.');
      return;
    }
    const request = ++latestRequest.current;
    const used = algorithm;
    setView('loading');

    let result;
    try {
      if (!playlistId) throw new Error('No source playlist');
      result = (await api.resequence(playlistId, used)).sequence;
    } catch (err) {
      console.warn('API resequence failed, using local sequencer:', err);
      result = new PlaylistSequencer(songs).getPlaylist(used);
    }

    if (request !== latestRequest.current) return; // a newer request superseded this one
    setSequence(result || []);
    setGeneratedWith(used);
    setSequenceId((n) => n + 1);
    setView('sequence');
  }

  async function saveToLibrary(name) {
    const songIds = sequence.map((s) => s._id || s.id);
    const res = await api.exportSequence(playlistId || '', { name, algorithm: generatedWith ?? algorithm, songIds });

    setExportOpen(false);
    setSavedFlash(true);
    timers.current.push(setTimeout(() => setSavedFlash(false), SAVED_FLASH_MS));

    const newId = res.playlist?._id || res._id;
    if (newId) {
      timers.current.push(setTimeout(() => navigate(`/playlists/${newId}`), REDIRECT_AFTER_SAVE_MS));
    }
  }

  return (
    <>
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        <SourcePanel
            playlists={playlists}
            playlistId={playlistId}
            playlistName={sourceName}
            songs={songs}
            loading={loading}
            selectedSongId={selectedSong?.id}
            onSelectPlaylist={onSelectPlaylist}
            onSelectSong={(song, id) => {
              setSelectedSong({ id, song });
              setView('song');
            }}
          />
          <EnginePanel algorithm={algorithm} onSelect={onAlgorithm} onGenerate={generate} generating={view === 'loading'} />
          <PreviewPanel
            view={view}
            song={selectedSong?.song}
            sequence={sequence}
            sequenceId={sequenceId}
            algorithm={generatedWith ?? algorithm}
            sourceName={sourceName}
            savedFlash={savedFlash}
            onExport={() => sequence.length > 0 && setExportOpen(true)}
          />
      </main>

      {exportOpen && (
        <ExportModal
          defaultName={`${prettyAlgorithm(generatedWith ?? algorithm).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())} Mix`}
          onSave={saveToLibrary}
          onClose={() => setExportOpen(false)}
        />
      )}
    </>
  );
}

/** /sequencer[?id=playlistId]: restructure a playlist with one of the six mood algorithms. */
export default function SequencerPage() {
  useDocumentTitle('Modus - Resequence');
  const [params, setParams] = useSearchParams();
  const [algorithm, setAlgorithm] = useState('romantic');

  const { playlists, loading: playlistsLoading } = usePlaylists();

  // Source: ?id= if given, else the default playlist, else the first one.
  const requestedId = params.get('id');
  const fallback = playlists.find(isDefaultPlaylist) ?? playlists[0];
  const playlistId = requestedId || fallback?._id || fallback?.id || null;

  const { playlist, songs, loading: songsLoading } = usePlaylist(playlistId);

  // Desktop: the page is exactly one viewport tall and each panel scrolls on its own.
  // Below lg it stacks and the page scrolls.
  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-on-surface lg:h-screen">
      <AppNavbar />
      <SequencerWorkspace
        key={playlistId ?? 'none'}
        algorithm={algorithm}
        onAlgorithm={setAlgorithm}
        playlists={playlists}
        playlistId={playlistId}
        playlist={playlist ?? playlists.find((p) => (p._id || p.id) === playlistId)}
        songs={songs}
        loading={playlistsLoading || songsLoading}
        onSelectPlaylist={(id) => id && setParams({ id })}
      />
    </div>
  );
}
