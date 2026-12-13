import type { Metadata } from "next";
import { DM_Sans, Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import localFont from "next/font/local";
import React from "react";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CreatorThemeProvider } from "@/components/theme/ThemeProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

// Interface faces. Inter and Newsreader stay loaded because form themes offer them.
const lausanne = localFont({
  src: [
    { path: "../fonts/TWKLausanne-350.woff2", weight: "350", style: "normal" },
    { path: "../fonts/TWKLausanne-400.woff", weight: "400", style: "normal" },
    { path: "../fonts/TWKLausanne-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/TWKLausanne-600.woff", weight: "600", style: "normal" },
    { path: "../fonts/TWKLausanne-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lausanne",
  display: "swap",
});

const tobias = localFont({
  src: [
    { path: "../fonts/Tobias-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Tobias-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-tobias",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — Conversational Form Builder`,
  description: "Build and share conversational one-question-at-a-time forms.",
};

const THEME_INIT_SCRIPT = `(function(){try{var p=window.location.pathname||'';var m=p==='/'||p.indexOf('/pricing')===0||p.indexOf('/login')===0||p.indexOf('/signup')===0;if(m||p.indexOf('/workspace')===0||p.indexOf('/forms')===0||p.indexOf('/organization')===0){var s=localStorage.getItem('typeform_creator_theme')||'system';var r=m?'light':(s==='dark'||s==='light'?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));document.documentElement.dataset.creatorTheme=r;if(m){document.documentElement.dataset.site='marketing';}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${lausanne.variable} ${tobias.variable} ${inter.variable} ${newsreader.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-appBg text-ink font-sans antialiased">
        <CreatorThemeProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </CreatorThemeProvider>
      </body>
    </html>
  );
}
