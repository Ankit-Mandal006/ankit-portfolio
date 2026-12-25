import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import BackgroundGlow from "@/components/home/BackgroundGlow";
import MeshBackground from "@/components/home/MeshBackground";
import ConditionalLayout from "@/components/layout/ConditionalLayout";
import ConditionalFooter from "@/components/layout/ConditionalFooter";

import "./globals.css";
import { Pixelify_Sans, JetBrains_Mono } from "next/font/google";

const pixel = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

// make sure both variables are on the body (or html):
// <body className={`${pixel.variable} ${mono.variable}`}>
const geistSans = localFont({
  src: "../../public/fonts/geist-latin.woff2",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "100 900",
});

const geistMono = localFont({
  src: "../../public/fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  display: "swap",
  weight: "100 900",
});

const pressStart = localFont({
  src: "../../public/press-start-2p.ttf",
  variable: "--font-press-start",
  display: "swap",
  weight: "400",
});

const silkScreen = localFont({
  src: [
    { path: "../../public/fonts/silkscreen-regular.ttf", weight: "400" },
    { path: "../../public/fonts/silkscreen-bold.ttf", weight: "700" },
  ],
  variable: "--font-silkscreen",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ankit Mandal",
  description: "Unity Developer • Game Designer • Creator of Spy-Fiction",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${pressStart.variable} ${silkScreen.variable}`}
    >
      <body className="min-h-screen bg-black text-white overflow-x-clip md:overflow-x-hidden">
        <MeshBackground />
        <BackgroundGlow />

        {/* ScrollProgress + Navbar — hidden on /admin and /login */}
        <ConditionalLayout />

        <main className="flex-1 overflow-x-clip md:overflow-x-visible">
          {children}
        </main>

        {/* Footer with Contact section — hidden on /admin and /login */}
        <ConditionalFooter />
        <Analytics />
      </body>
    </html>
  );
}
