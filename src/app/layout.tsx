import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  DM_Serif_Display,
  Inter,
  Libre_Baskerville,
  Lora,
  Merriweather,
  Playfair_Display,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { CosrimStudioDock } from "../components/CosrimStudioDock";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quote Studio",
  description:
    "Minimalist quote creator with vector typography for Desktop (16:9) and Mobile (9:16).",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVariables = [
    playfair.variable,
    lora.variable,
    merriweather.variable,
    cormorant.variable,
    baskerville.variable,
    dmSerif.variable,
    inter.variable,
    spaceGrotesk.variable,
  ].join(" ");

  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="h-full overflow-hidden">{children}
      <CosrimStudioDock />
    </body>
    </html>
  );
}
