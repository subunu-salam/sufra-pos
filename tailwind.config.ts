import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bone: "#F5F2EC",
        paper: "#FBFAF7",
        line: "#E6E1D8",
        ink: { DEFAULT: "#2E302C", soft: "#6B6F68", faint: "#9A9D96" },
        sage: { 100: "#E7EEE4", 200: "#D3E0CF", 400: "#9DB59A", 600: "#5E7A61", 700: "#4A6250" },
        sky: { 100: "#E6EEF3", 200: "#CFDDE7", 600: "#557189" },
        blush: { 100: "#F6E7E3", 200: "#EDD1CA", 600: "#A9614F" },
        butter: { 100: "#F7F0DA", 200: "#EFE1B3", 600: "#8F7531" },
        lilac: { 100: "#EEEAF4", 200: "#DCD4EA", 600: "#6E6090" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(46,48,44,.04), 0 4px 16px rgba(46,48,44,.05)",
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
export default config;
