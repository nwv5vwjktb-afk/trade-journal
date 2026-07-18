/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './contexts/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0a',
        surface: '#151515',
        surface2: '#1e1e1e',
        border: '#2b2b2b',
        text: '#f0f0f0',
        dim: '#9a9a9a',
        faint: '#6b6b6b',
        win: '#4ade80',
        loss: '#f87171'
      },
      fontFamily: {
        mono: ['SFMono-Regular', 'Consolas', 'Menlo', 'monospace']
      }
    }
  },
  plugins: []
};
