import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Estúdio Under7 · Equipe",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
