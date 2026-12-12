import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        appBg: "#F7F7F8",
        marketingBg: "#FAF9FB",
        surface: "#FFFFFF",
        borderSubtle: "#EEEDEF",
        primary: {
          DEFAULT: "#3C323E",
          hover: "#4C414E",
        },
        ink: {
          DEFAULT: "#2A222B",
          muted: "#6E6770",
          subtle: "#9A939C",
        },
        lilac: "#ECCFFA",
        upgrade: {
          DEFAULT: "#177767",
          hover: "#136355",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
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
