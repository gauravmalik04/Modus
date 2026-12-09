import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Alert from '../../components/ui/Alert.jsx';
import { passwordStrength } from '../../lib/validation.js';
import { PRESETS, PRESET_ORDER, DEFAULT_PRESET } from '../landing/presets.js';
import StrengthMeter from './StrengthMeter.jsx';

const html = (node) => renderToStaticMarkup(node);

describe('StrengthMeter', () => {
  it('shows the requirement when empty', () => {
    const out = html(<StrengthMeter score={0} />);
    expect(out).toContain('required (8+ chars)');
    expect(out).not.toContain('bg-error');
  });

  it('fills as many segments as the score and labels the level', () => {
    const weak = html(<StrengthMeter score={1} />);
    expect(weak.match(/bg-error/g)).toHaveLength(1);
    expect(weak).toContain('WEAK');
    const strong = html(<StrengthMeter score={4} />);
    expect(strong.match(/ bg-primary(?=[ "])/g)).toHaveLength(4);
    expect(strong).toContain('STRONG');
  });

  it('works with the real scoring function', () => {
    expect(html(<StrengthMeter score={passwordStrength('Abcdefg1!')} />)).toContain('STRONG');
  });
});

describe('Alert', () => {
  it('announces errors assertively and success politely', () => {
    expect(html(<Alert>Bad</Alert>)).toContain('role="alert"');
    const ok = html(<Alert tone="success">Done</Alert>);
    expect(ok).toContain('role="status"');
    expect(ok).toContain('check_circle');
  });
});

describe('landing presets', () => {
  it('has a default preset and two tracks per preset', () => {
    expect(PRESET_ORDER).toContain(DEFAULT_PRESET);
    for (const id of PRESET_ORDER) {
      const p = PRESETS[id];
      expect(p.id).toBe(id);
      expect(p.hue).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.tracks).toHaveLength(2);
      for (const t of p.tracks) {
        expect(t.meter).toBeGreaterThan(0);
        expect(t.meter).toBeLessThanOrEqual(1);
      }
    }
  });
});
