import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import CookiePreferences from "@/components/CookiePreferences";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { MotionPreferenceProvider } from "@/components/motion/MotionPreference";
import { colors } from "@/lib/theme";
import "./globals.css";
import "./site-chrome.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-inter-tight",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OriginTrace | See what changed in your work",
  description:
    "Compare artwork and thumbnails side by side, inspect the file details behind each edit, and preview how code evidence could be reviewed. The public comparison tools run in your browser.",
};

export const viewport: Viewport = {
  themeColor: colors.page,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${interTight.variable} ${jetbrainsMono.variable} antialiased`}>
      <body>
        <MotionPreferenceProvider>
          <a href="#main" className="skip-link">Skip to content</a>
          <Header />
          <CookiePreferences />
          {children}
          <Footer />
        </MotionPreferenceProvider>
      </body>
    </html>
  );
}
