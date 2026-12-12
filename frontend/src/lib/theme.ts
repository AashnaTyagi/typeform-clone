import type { FontFamilyOption, ThemeConfig } from "@/lib/types";

export interface ThemePreset {
  id: string;
  name: string;
  theme: ThemeConfig;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "classic-light",
    name: "Classic Light",
    theme: {
      bg_color: "#FFFFFF",
      text_color: "#2A222B",
      accent_color: "#3C323E",
      button_color: "#3C323E",
      button_text_color: "#FFFFFF",
      font_family: "Inter",
    },
  },
  {
    id: "warm-sand",
    name: "Warm Editorial",
    theme: {
      bg_color: "#FAF7F2",
      text_color: "#2B241E",
      accent_color: "#7C4D2B",
      button_color: "#2B241E",
      button_text_color: "#FAF7F2",
      font_family: "Newsreader",
    },
  },
  {
    id: "soft-lilac",
    name: "Soft Lilac",
    theme: {
      bg_color: "#FAF5FF",
      text_color: "#2A1F33",
      accent_color: "#7E22CE",
      button_color: "#3C323E",
      button_text_color: "#FFFFFF",
      font_family: "DM Sans",
    },
  },
  {
    id: "forest-calm",
    name: "Forest Calm",
    theme: {
      bg_color: "#F2F8F6",
      text_color: "#15322C",
      accent_color: "#177767",
      button_color: "#177767",
      button_text_color: "#FFFFFF",
      font_family: "Inter",
    },
  },
  {
    id: "midnight",
    name: "Midnight Dark",
    theme: {
      bg_color: "#1E1A22",
      text_color: "#F8F6FA",
      accent_color: "#ECCFFA",
      button_color: "#ECCFFA",
      button_text_color: "#2A222B",
      font_family: "JetBrains Mono",
    },
  },
];

export const FONT_OPTIONS: Array<{ value: FontFamilyOption; label: string }> = [
  { value: "Inter", label: "Inter (Clean UI)" },
  { value: "Newsreader", label: "Newsreader (Editorial Serif)" },
  { value: "DM Sans", label: "DM Sans (Friendly Geometric)" },
  { value: "JetBrains Mono", label: "JetBrains Mono (Technical)" },
];

export function getFontFamilyCss(font: FontFamilyOption): string {
  switch (font) {
    case "Newsreader":
      return "var(--font-newsreader), Georgia, serif";
    case "DM Sans":
      return "var(--font-dm-sans), system-ui, sans-serif";
    case "JetBrains Mono":
      return "var(--font-jetbrains-mono), ui-monospace, monospace";
    case "Inter":
    default:
      return "var(--font-inter), system-ui, sans-serif";
  }
}
