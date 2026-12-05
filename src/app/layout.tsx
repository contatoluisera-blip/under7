import type { Metadata, Viewport } from "next";
import { Anton, Archivo, Bungee, Caveat_Brush, Permanent_Marker } from "next/font/google";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], style: ["normal", "italic"], weight: ["400", "600", "800", "900"], variable: "--font-archivo", display: "swap" });
const bungee = Bungee({ weight: "400", subsets: ["latin"], variable: "--font-bungee", display: "swap" });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], variable: "--font-marker", display: "swap" });
const pincel = Caveat_Brush({ weight: "400", subsets: ["latin"], variable: "--font-pincel", display: "swap" });

export const metadata: Metadata = {
  title: "Under7 Premium",
  description: "Under Premium · 5 de dezembro · SEST SENAT DF. Mande sua foto para o telão.",
};

export const viewport: Viewport = { themeColor: "#f5c3cf", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${archivo.variable} ${bungee.variable} ${marker.variable} ${pincel.variable}`}>
      <body>{children}</body>
    </html>
  );
}
