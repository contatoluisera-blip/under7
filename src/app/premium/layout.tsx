import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Under Premium · Mande sua foto",
  description: "Tire uma selfie, conte quem você veio assistir e apareça no telão no final do espetáculo.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
