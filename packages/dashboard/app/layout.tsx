import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  subsets:  ["latin"],
  variable: "--font-sans",
  weight:   ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets:  ["latin"],
  variable: "--font-mono",
  weight:   ["400", "500", "700"],
});

export const metadata: Metadata = {
  title:       "Polaris — AI Compliance Dashboard",
  description: "Compliance middleware for AI agents on Base blockchain",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body style={{ margin: 0, background: "#0a0a0f", fontFamily: "var(--font-sans, sans-serif)" }}>
        {children}
      </body>
    </html>
  );
}
