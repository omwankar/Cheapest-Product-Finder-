/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#161b22',
          raised: '#1c2128',
          overlay: '#21262d',
        },
        border: {
          DEFAULT: '#30363d',
        },
      },
    },
  },
  plugins: [],
};
