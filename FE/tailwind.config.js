/**
 * Tailwind config for the "Wine & Sand" theme. Colours,
 * fonts and effects come from CSS variables defined in src/styles/theme.css, so
 * the palette lives in one file and utilities accept opacity (`bg-primary/60`).
 */

const colorNames = [
  'background',
  'surface',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'outline',
  'outline-variant',
  'on-surface',
  'on-surface-variant',
  'primary',
  'primary-container',
  'on-primary',
  'on-primary-container',
  'secondary',
  'secondary-container',
  'tertiary',
  'tertiary-container',
  'error',
  'on-error',
  'error-container',
  'on-error-container',
];

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(colorNames.map((name) => [name, `rgb(var(--c-${name}) / <alpha-value>)`])),
      // Preflight uses this as the default border colour: a bare `border` is the 1px separator.
      borderColor: { DEFAULT: 'rgb(var(--c-outline-variant) / <alpha-value>)' },
      borderRadius: {
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '0.5rem',
        full: '9999px',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        headline: ['var(--font-display)'],
        display: ['var(--font-display)'],
        body: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      boxShadow: {
        'emerald-subtle': 'var(--shadow-emerald-subtle)',
        'emerald-glow': 'var(--shadow-emerald-glow)',
      },
      letterSpacing: {
        heading: 'var(--tracking-heading)',
      },
    },
  },
};
