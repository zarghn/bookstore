import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obs: "#050102",
        ox: "#380a0e",
        oxr: "#541016",
        cream: { DEFAULT: "#d9c3a8", l: "#f0e2ce", m: "#8f7b65" },
        amber: { DEFAULT: "#ffae2b" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        disp: ["var(--font-disp)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        fa: ["var(--font-fa)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        cover: "-6px 12px 26px rgba(0,0,0,.6)",
        glass: "0 18px 50px rgba(0,0,0,.85), inset 0 1px 0 rgba(255,200,120,.14)",
      },
    },
  },
  plugins: [],
};

export default config;
