/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1a1a2e',
        coral: '#ff6b6b',
        teal: '#0d9488',
        sand: '#fef6e4',
      },
    },
  },
  plugins: [],
};
