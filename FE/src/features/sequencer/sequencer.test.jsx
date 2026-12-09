import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Select from '../../components/ui/Select.jsx';
import { PRESET_THRESHOLDS } from '../../lib/sequencer/thresholds.js';
import { ALGORITHMS, algorithmHue, minutesAndSeconds, percent, prettyAlgorithm } from './algorithms.js';

describe('algorithms', () => {
  it('covers exactly the six thresholded presets, each with an icon and a hue', () => {
    expect(ALGORITHMS.map((a) => a.key).sort()).toEqual(Object.keys(PRESET_THRESHOLDS).sort());
    for (const a of ALGORITHMS) {
      expect(a.icon).toBeTruthy();
      expect(algorithmHue(a.key)).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('formats names, lengths and percentages', () => {
    expect(prettyAlgorithm('feel_good')).toBe('FEEL GOOD');
    expect(minutesAndSeconds([{ duration_ms: 90000 }, { duration_ms: 61000 }])).toBe('2M 31S');
    expect(minutesAndSeconds([])).toBe('0M 0S');
    expect(percent(0.456)).toBe('46%');
    expect(percent(undefined)).toBeNull();
  });
});

describe('Select', () => {
  it('links its label and renders options', () => {
    const out = renderToStaticMarkup(
      <Select id="src" label="Source" defaultValue="b">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>,
    );
    expect(out).toContain('for="src"');
    expect(out).toContain('appearance-none');
    expect(out).toContain('<option value="b"');
  });
});
