"use client";

import { TelaMusica } from "@/components/tela-musica";
import { TelaAvulsa } from "@/components/tela-avulsa";

/** Rota avulsa da tela do lançamento musical (o mesmo conteúdo do modo "Música" do telão). */
export default function Musica() {
  return <TelaAvulsa><TelaMusica /></TelaAvulsa>;
}
