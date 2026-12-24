import type { Config } from 'tailwindcss';

/** Farben vom Marchfeld: Feldgrün, Spargel, Karotte. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#12261C',
        field: { DEFAULT: '#1D4B35', deep: '#163A29' },
        moss: '#4F6656',
        spargel: { DEFAULT: '#DFE9C6', light: '#F4F7EA' },
        line: '#C4D0AE',
        /** Ränder von Eingabefeldern, mindestens 3:1 zum Hintergrund */
        edge: '#74866E',
        carrot: { DEFAULT: '#FF7A33', dark: '#B03F06' },
      },
      fontFamily: {
        sans: ['Barlow', 'system-ui', 'sans-serif'],
        sign: ['"Barlow Semi Condensed"', 'Barlow', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
