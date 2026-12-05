import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['ui-serif', 'Georgia', 'Cambria', '"Songti SC"', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(28 25 23 / 0.04), 0 12px 32px -24px rgb(28 25 23 / 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
