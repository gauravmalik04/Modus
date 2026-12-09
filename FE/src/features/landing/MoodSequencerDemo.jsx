import { forwardRef, useEffect, useRef, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import { cx } from '../../lib/cx.js';
import { DEFAULT_PRESET, PRESETS, PRESET_ORDER } from './presets.js';

const SWAP_OUT_MS = 150;

const tint = (hue, pct) => `color-mix(in srgb, ${hue} ${pct}%, transparent)`;

/**
 * The interactive "Mood Sequencer" demo: a preset badge, two sample tracks and a
 * grid of four preset cards. Picking a preset updates the cards and badge at
 * once, then fades the track rows out, swaps their content and fades them in.
 */
const MoodSequencerDemo = forwardRef(function MoodSequencerDemo(_props, sectionRef) {
  const [presetId, setPresetId] = useState(DEFAULT_PRESET);
  const [shownId, setShownId] = useState(DEFAULT_PRESET); // preset whose tracks are on screen
  const [swapping, setSwapping] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function selectPreset(id) {
    if (!PRESETS[id]) return;
    clearTimeout(timer.current);
    setPresetId(id);
    setSwapping(true);
    timer.current = setTimeout(() => {
      setShownId(id);
      setPlayingIndex(null);
      setSwapping(false);
    }, SWAP_OUT_MS);
  }

  function cycleBadge() {
    selectPreset(PRESET_ORDER[(PRESET_ORDER.indexOf(presetId) + 1) % PRESET_ORDER.length]);
  }

  const preset = PRESETS[presetId];
  const shown = PRESETS[shownId];

  return (
    <section ref={sectionRef} id="mood-sequencer" className="scroll-mt-24 border-y border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col gap-3">
          <Kicker>FEATURE // MOOD SEQUENCER</Kicker>
          <h2 className="font-display text-3xl font-extrabold tracking-heading md:text-4xl">
            THE MOOD <span className="text-primary">SEQUENCER</span>
          </h2>
          <p className="max-w-2xl text-on-surface-variant">
            Dial in your exact vibe. Our algorithms analyze tempo, key, and sonic texture to curate the perfect playlist.
          </p>
        </div>

        <div className="flex flex-col items-start gap-8 lg:flex-row">
          <Card className="flex w-full max-w-md flex-col gap-4 p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <span className="font-mono text-xs uppercase tracking-wider text-on-surface-variant">Preset</span>
              <button
                type="button"
                onClick={cycleBadge}
                aria-label={`Preset: ${preset.name}. Select next preset`}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                style={{ color: preset.hue, borderColor: tint(preset.hue, 45), backgroundColor: tint(preset.hue, 12) }}
              >
                {preset.name}
                <Icon name="expand_more" className="text-base" />
              </button>
            </div>

            <div className={cx('flex flex-col gap-3 transition-all duration-200', swapping ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100')}>
              {shown.tracks.map((track, index) => {
                const playing = playingIndex === index;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3 transition-colors hover:bg-surface-container-high"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPlayingIndex(playing ? null : index)}
                        aria-label={`${playing ? 'Pause' : 'Play'} ${track.title}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-surface-container text-primary transition-colors hover:border-primary/50"
                      >
                        <Icon name={playing ? 'pause' : 'play_arrow'} filled className="text-xl" />
                      </button>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-on-surface">{track.title}</span>
                        <span className="truncate font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">{track.artist}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-xs font-bold" style={{ color: shown.hue }}>
                        {track.bpm} BPM
                      </span>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-container-highest" aria-hidden="true">
                        <div className="h-full rounded-full" style={{ width: `${track.meter * 100}%`, backgroundColor: shown.hue }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid w-full max-w-sm grid-cols-2 gap-3" role="group" aria-label="Presets">
            {PRESET_ORDER.map((id) => {
              const p = PRESETS[id];
              const active = id === presetId;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPreset(id)}
                  className={cx(
                    'flex flex-col items-start gap-2.5 rounded-lg border p-4 text-left transition-all duration-200',
                    active
                      ? 'border-primary bg-surface-container-high shadow-emerald-subtle'
                      : 'border-outline-variant bg-surface-container hover:border-outline hover:bg-surface-container-high',
                  )}
                >
                  <span
                    className="rounded border px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wide"
                    style={{ color: p.hue, borderColor: tint(p.hue, 45), backgroundColor: tint(p.hue, 12) }}
                  >
                    {p.name}
                  </span>
                  <span className={cx('text-sm', active ? 'text-on-surface' : 'text-on-surface-variant')}>{p.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});

export default MoodSequencerDemo;
