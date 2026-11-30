import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#060913",
        surface: "#0C1222",
        "surface-2": "#111A2E",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(16,185,129,0.25), 0 8px 40px -12px rgba(16,185,129,0.35)",
        "glow-rose": "0 0 0 1px rgba(244,63,94,0.35), 0 8px 40px -12px rgba(244,63,94,0.45)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 50px -24px rgba(0,0,0,0.8)",
      },
      keyframes: {
        "spotlight-drift": {
          "0%, 100%": { transform: "translate(-50%, 0) scale(1)", opacity: "0.9" },
          "50%": { transform: "translate(-46%, 3%) scale(1.08)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "spotlight-drift": "spotlight-drift 12s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
