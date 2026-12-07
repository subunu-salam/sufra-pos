import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bone: "#FBF3EC",
        paper: "#FFFFFF",
        line: "#F1E4D9",
        ink: { DEFAULT: "#2B2739", soft: "#6E6878", faint: "#A59FAE" },
        // primary coral
        sage: { 100: "#FFEDE6", 200: "#FFD5C6", 400: "#F99B7C", 600: "#F47A57", 700: "#EF6A45" },
        // lavender blue
        sky: { 100: "#EEEDFB", 200: "#DCD9F5", 600: "#5B54A8" },
        // rose for alerts
        blush: { 100: "#FDE8E6", 200: "#F8C7C2", 600: "#D4483F" },
        // sunny yellow
        butter: { 100: "#FFF4D9", 200: "#FBD677", 600: "#A8740F" },
        lilac: { 100: "#F2ECFB", 200: "#E2D5F5", 600: "#7A58A8" },
        mint: { 100: "#E5F5EC", 600: "#2F8A5B" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(120,70,40,.04), 0 8px 24px rgba(120,70,40,.06)",
        lift: "0 12px 32px rgba(239,106,69,.22)",
      },
      borderRadius: { xl2: "1.5rem" },
    },
  },
  plugins: [],
};
export default config;
