import type { Config } from "tailwindcss";

// The same `sd` tokens as serika.dev (app/globals.css there).
const sd = (name: string) => `rgb(var(--sd-${name}-rgb) / <alpha-value>)`;
const COLORS = ["bg", "surface", "surface-2", "line", "line-soft", "fg", "fg-2", "muted", "dim", "violet", "violet-strong", "violet-soft", "violet-deep", "night", "success", "warning", "danger"];

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { sd: Object.fromEntries(COLORS.map((name) => [name, sd(name)])) },
      borderRadius: { sd: "4px" },
      fontFamily: {
        display: ["var(--font-outfit)", "Outfit", "system-ui", "sans-serif"],
        ui: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "Liberation Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
