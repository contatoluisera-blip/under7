import type { Metadata, Viewport } from "next";
import "./estudio.css";

export const metadata: Metadata = {
  title: "Estúdio Under7 · Pré-agendamento",
  description: "Escolha o horário que você quer no estúdio da Under7 Escola de Artes para fotos, vídeos e portfólio. A equipe confirma pelo WhatsApp.",
};

export const viewport: Viewport = { themeColor: "#0d0c0e" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
