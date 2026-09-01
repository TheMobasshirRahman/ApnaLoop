import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // The noticeboard: a warm charcoal board and warm-neutral paper —
        // deliberately not cold near-black, and not cream (see design-plan
        // critique: cream+serif reads as a different, equally generic template).
        board: {
          DEFAULT: '#211D19',
          raised: '#2A2521',
          line: 'rgba(237, 234, 226, 0.10)',
          'line-strong': 'rgba(237, 234, 226, 0.20)',
        },
        paper: {
          DEFAULT: '#EDEAE2',
          dim: '#E3DFD4',
          ink: '#2A2622',
          'ink-soft': '#5B5650',
        },
        // One accent, one job — never a general "brand" colour reused
        // everywhere. Each pin colour belongs to exactly one commerce mode.
        sell: {
          DEFAULT: '#2F6D4F',
          soft: '#DCEAE1',
          text: '#1E4A35',
        },
        ledger: {
          DEFAULT: '#2D4A6D',
          soft: '#DCE4EE',
          text: '#1D3049',
        },
        departure: {
          DEFAULT: '#B23A2E',
          soft: '#F3DDD9',
          text: '#7A2419',
        },
        turmeric: {
          DEFAULT: '#C98A2C',
          soft: '#F3E3C7',
          text: '#6E4A16',
        },

        // Legacy "Sevora" tokens — still referenced by screens this pass
        // didn't reach (Navbar/Footer/auth/chat/admin/modals). Kept so
        // those pages don't break; not used by anything new.
        dark: {
          bg: '#0a0b0e',
          surface: '#111217',
          elevated: '#16171e',
          card: '#14151b',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-hover': 'rgba(255, 255, 255, 0.18)',
        },
        brand: {
          50: '#f6fee7', 100: '#ecfccb', 200: '#d9f99d', 300: '#bef264',
          400: '#a2e701', 500: '#84cc16', 600: '#65a30d', 700: '#4d7c0f',
          800: '#3f6212', 900: '#1a2e05', 950: '#0d1802',
        },
        accent: {
          50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74',
          400: '#fb923c', 500: '#ff6b00', 600: '#ea580c', 700: '#c2410c',
          800: '#9a3412', 900: '#7c2d12',
        },
        exchange: {
          50: '#eff6ff', 100: '#dbeafe', 400: '#60a5fa', 500: '#3b82f6',
          600: '#2563eb', 700: '#1d4ed8',
        },
        need: {
          50: '#faf5ff', 100: '#f3e8ff', 400: '#c084fc', 500: '#a855f7',
          600: '#9333ea', 700: '#7e22ce',
        },
      },
      fontFamily: {
        // Hind: designed as a genuine Latin/Devanagari pair (Indian Type
        // Foundry), not a system font asked to render Hindi as an afterthought.
        sans: ['var(--font-hind)', 'system-ui', 'sans-serif'],
        // Reserved for numerals — prices, countdowns, distances — the one
        // place a tabular/mono face earns its keep (departure-board digits).
        mono: ['var(--font-plex-mono)', 'ui-monospace', 'monospace'],
        display: ['"Instrument Sans"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      boxShadow: {
        // A notice pinned to a board sits slightly proud of it — a short,
        // grounded shadow, not a glow. No colour-tinted hover glows.
        pin: '0 1px 2px rgba(0,0,0,0.3), 0 6px 16px -8px rgba(0,0,0,0.5)',
        card: '0 4px 20px -2px rgba(0, 0, 0, 0.4), 0 2px 8px -2px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 16px 40px -8px rgba(0, 0, 0, 0.7), 0 0 24px -4px rgba(162, 231, 1, 0.08)',
        'glow-lime': '0 0 30px -5px rgba(162, 231, 1, 0.25)',
        'glow-orange': '0 0 30px -5px rgba(255, 107, 0, 0.25)',
        'glow-blue': '0 0 30px -5px rgba(59, 130, 246, 0.25)',
        'glow-purple': '0 0 30px -5px rgba(168, 85, 247, 0.25)',
      },
    },
  },
  plugins: [],
};
export default config;
