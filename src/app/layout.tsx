import type { Metadata, Viewport } from "next";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], style: ["normal", "italic"], weight: ["400", "600", "800", "900"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  title: "Under7 Escola de Artes",
  description: "Danças urbanas, teatro e cinema de bolso em Águas Claras, DF.",
};

export const viewport: Viewport = { themeColor: "#ff4fd8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
