import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        matcha: {
          50: '#f3f9ee',
          100: '#e6f2dc',
          200: '#d0e8bd',
          300: '#c5e7aa',
          400: '#b8df9b',
          500: '#98cb74',
        },
        forest: {
          600: '#3f6b2c',
          700: '#2f5220',
          800: '#233f18',
          900: '#192d11',
        },
        obsidian: {
          800: '#232723',
          900: '#171a17',
          950: '#101210',
        },
        canvas: {
          light: '#f2f6ee',
          dark: '#0c0f0c',
        },
        surface: {
          dark: '#151815',
        },
      },
      backgroundImage: {
        'grid-light':
          'linear-gradient(to right, rgba(120, 142, 114, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(120, 142, 114, 0.11) 1px, transparent 1px)',
        'grid-dark':
          'linear-gradient(to right, rgba(184, 223, 155, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(184, 223, 155, 0.055) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '28px 28px',
      },
    },
  },
  plugins: [],
};

export default config;
