import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Button from './Button.jsx';
import Card from './Card.jsx';
import CoverImage from './CoverImage.jsx';
import { DEFAULT_COVER } from '../../lib/cover.js';
import { Chip, MoodChip } from './Chip.jsx';
import EmptyState from './EmptyState.jsx';
import Field from './Field.jsx';
import IconButton from './IconButton.jsx';
import Kicker from './Kicker.jsx';
import ProgressBar from './ProgressBar.jsx';
import ScoreBadge from './ScoreBadge.jsx';
import SegmentedNav from './SegmentedNav.jsx';
import Slider from './Slider.jsx';
import StatusBar, { Stat } from './StatusBar.jsx';

const html = (node) => renderToStaticMarkup(node);

describe('Button', () => {
  it('renders variants and defaults to type=button', () => {
    expect(html(<Button>Go</Button>)).toMatch(/type="button"[^>]*class="[^"]*bg-primary/);
    expect(html(<Button variant="secondary">Go</Button>)).toContain('border-outline-variant');
    expect(html(<Button variant="danger">Go</Button>)).toContain('bg-error-container');
  });

  it('shows icons and disables while loading', () => {
    const out = html(<Button icon="add" loading>Go</Button>);
    expect(out).toContain('disabled=""');
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('role="status"'); // spinner replaces the icon
    expect(out).not.toContain('>add<');
    expect(html(<Button icon="add">Go</Button>)).toContain('>add<');
  });

  it('renders another element without button-only attributes', () => {
    const out = html(<Button as="a" href="/x" disabled>Go</Button>);
    expect(out).toContain('<a ');
    expect(out).toContain('aria-disabled="true"');
    expect(out).not.toContain('type=');
  });
});

describe('IconButton', () => {
  it('uses the label as accessible name and tooltip', () => {
    const out = html(<IconButton icon="close" label="Close" />);
    expect(out).toContain('aria-label="Close"');
    expect(out).toContain('title="Close"');
  });
});

describe('Field', () => {
  it('links label, input and message', () => {
    const out = html(<Field id="email" label="Email" hint="We never share it" />);
    expect(out).toContain('for="email"');
    expect(out).toContain('aria-describedby="email-message"');
    expect(out).toContain('We never share it');
  });

  it('flags errors for assistive tech and styles them red', () => {
    const out = html(<Field id="pw" label="Password" error="Too short" />);
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain('role="alert"');
    expect(out).toContain('border-error');
  });

  it('adds a password toggle and a leading icon', () => {
    expect(html(<Field id="p" password />)).toContain('type="password"');
    expect(html(<Field id="p" password />)).toContain('Show password');
    expect(html(<Field id="s" icon="search" />)).toContain('pl-9');
  });
});

describe('Chip and MoodChip', () => {
  it('uses a tinted hue for moods and a muted chip for other tags', () => {
    const mood = html(<MoodChip mood="Romantic 82" />);
    expect(mood).toContain('color-mix');
    expect(mood).toContain('Romantic 82');
    const other = html(<MoodChip mood="Default" />);
    expect(other).not.toContain('color-mix');
    expect(other).toContain('text-on-surface-variant');
    expect(html(<Chip variant="accent">A</Chip>)).toContain('text-primary');
  });
});

describe('display components', () => {
  it('Kicker pulses by default', () => {
    expect(html(<Kicker>Collection</Kicker>)).toContain('animate-pulse');
    expect(html(<Kicker pulse={false}>Collection</Kicker>)).not.toContain('animate-pulse');
  });

  it('ScoreBadge prints the score', () => {
    expect(html(<ScoreBadge score={89} />)).toContain('MS: 89');
  });

  it('SegmentedNav marks the active item', () => {
    const out = html(
      <MemoryRouter>
        <SegmentedNav items={[{ to: '/sequencer', label: 'Sequencer', active: false }, { to: '/library', label: 'Library', active: true }]} />
      </MemoryRouter>,
    );
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
    expect(out).toMatch(/aria-current="page"[^>]*>.*Library/);
  });

  it('StatusBar renders stats', () => {
    const out = html(<StatusBar><Stat label="Tracks" value={20} live accent /></StatusBar>);
    expect(out).toContain('Tracks');
    expect(out).toContain('text-primary');
    expect(out).toContain('animate-pulse');
  });

  it('EmptyState supports an error tone', () => {
    const out = html(<EmptyState title="Nothing here" tone="error">Try again</EmptyState>);
    expect(out).toContain('Nothing here');
    expect(out).toContain('border-error/40');
  });

  it('Card adds hover treatment only when interactive', () => {
    expect(html(<Card interactive />)).toContain('hover:shadow-emerald-glow');
    expect(html(<Card />)).not.toContain('hover:shadow-emerald-glow');
  });
});

describe('Slider and ProgressBar', () => {
  it('Slider exposes slider semantics', () => {
    const out = html(<Slider value={0.5} onChange={() => {}} label="Volume" valueText="50%" />);
    expect(out).toContain('role="slider"');
    expect(out).toContain('aria-valuenow="50"');
    expect(out).toContain('aria-valuetext="50%"');
    expect(out).toContain('tabindex="0"');
  });

  it('Slider clamps out-of-range values and can be disabled', () => {
    expect(html(<Slider value={4} onChange={() => {}} label="V" />)).toContain('aria-valuenow="100"');
    const off = html(<Slider value={0.2} onChange={() => {}} label="V" disabled />);
    expect(off).toContain('aria-disabled="true"');
    expect(off).toContain('tabindex="-1"');
  });

  it('ProgressBar reports its value and accepts a custom colour', () => {
    const out = html(<ProgressBar value={0.3} color="#ff6b9d" />);
    expect(out).toContain('aria-valuenow="30"');
    expect(out).toContain('background-color:#ff6b9d');
    expect(html(<ProgressBar value={0.3} />)).toContain('bg-primary');
  });
});

describe('CoverImage', () => {
  it('shows the bundled default for empty and legacy cover values', () => {
    expect(html(<CoverImage src="" alt="x" />)).toContain(`src="${DEFAULT_COVER}"`);
    expect(html(<CoverImage src="static/hero_image.png" alt="x" />)).toContain(`src="${DEFAULT_COVER}"`);
  });

  it('keeps a custom URL and its alt text', () => {
    const out = html(<CoverImage src="https://cdn.test/a.jpg" alt="Cover art" className="c" />);
    expect(out).toContain('src="https://cdn.test/a.jpg"');
    expect(out).toContain('alt="Cover art"');
  });
});
