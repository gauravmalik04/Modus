/**
 * Demo presets for the landing page's Mood Sequencer. These are marketing
 * samples (not the six real mood presets) and the tracks are invented. `hue`
 * colours the preset's badge, BPM figures and meters: a data colour, drawn as a
 * tint on the sand surfaces.
 */
export const PRESETS = {
  focus: {
    id: 'focus',
    name: 'Focus',
    description: 'Deep concentration flows.',
    hue: '#0e7490',
    tracks: [
      { title: 'Synaptic Resonance', artist: 'Cortex Node', bpm: 112, meter: 0.7 },
      { title: 'Deep Monolith', artist: 'Kavinsky Lab', bpm: 106, meter: 0.64 },
    ],
  },
  hype: {
    id: 'hype',
    name: 'Hype',
    description: 'High-energy rhythms.',
    hue: '#c2410c',
    tracks: [
      { title: 'Overdrive Riot', artist: 'Volt Distortion', bpm: 142, meter: 0.94 },
      { title: 'Subsonic Velocity', artist: 'Bass pressure 909', bpm: 138, meter: 0.88 },
    ],
  },
  mellow: {
    id: 'mellow',
    name: 'Mellow',
    description: 'Relaxed, downtempo vibes.',
    hue: '#1d4ed8',
    tracks: [
      { title: 'Midnight Drift', artist: 'Artist Name', bpm: 85, meter: 0.75 },
      { title: 'Echoes of Slate', artist: 'Producer X', bpm: 72, meter: 0.6 },
    ],
  },
  chill: {
    id: 'chill',
    name: 'Chill',
    description: 'Ambient background spaces.',
    hue: '#7a1f33',
    tracks: [
      { title: 'Velvet Horizon', artist: 'Lo-Fi Collective', bpm: 64, meter: 0.46 },
      { title: 'Astral Drift', artist: 'Soma Dreams', bpm: 58, meter: 0.38 },
    ],
  },
};

export const PRESET_ORDER = Object.keys(PRESETS);
export const DEFAULT_PRESET = 'mellow';
