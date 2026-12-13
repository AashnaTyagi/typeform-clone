import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-creator-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        appBg: "var(--bg-app)",
        marketingBg: "var(--bg-marketing)",
        surface: "var(--surface)",
        borderSubtle: "var(--border-subtle)",
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
        },
        ink: {
          DEFAULT: "var(--text-main)",
          muted: "var(--text-muted)",
          subtle: "var(--text-subtle)",
        },
        lilac: "var(--accent-lilac)",
        upgrade: {
          DEFAULT: "var(--upgrade-green)",
          hover: "var(--upgrade-green-hover)",
        },
      },
      fontFamily: {
        sans: ["var(--font-lausanne)", "Arial", "sans-serif"],
        serif: ["var(--font-tobias)", "Times New Roman", "serif"],
      },
      borderRadius: {
        control: "8px",
        card: "12px",
        modal: "16px",
      },
      boxShadow: {
        soft: "0 1px 3px rgba(42, 34, 43, 0.05), 0 1px 2px rgba(42, 34, 43, 0.04)",
        card: "0 4px 16px rgba(42, 34, 43, 0.06)",
        popover: "0 10px 30px rgba(42, 34, 43, 0.10), 0 2px 6px rgba(42, 34, 43, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
