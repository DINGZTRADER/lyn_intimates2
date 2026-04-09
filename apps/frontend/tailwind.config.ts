import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sand: '#f4ede3',
        ink: '#1f1720',
        berry: '#8e3557',
        blush: '#f8dfe8',
        gold: '#b68b4c',
      },
      boxShadow: {
        soft: '0 20px 40px rgba(31, 23, 32, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
