"use client";

import { useEffect, useState } from "react";
import { CONFIG_PADRAO, mural, type ConfigTelao } from "@/lib/mural";
import { TelaFotos } from "@/components/tela-fotos";
import { TelaAvulsa } from "@/components/tela-avulsa";

/** Rota avulsa da tela das fotos oficiais (o mesmo conteúdo do modo "Fotos oficiais" do telão). */
export default function Divulgacao() {
  const [cfg, setCfg] = useState<ConfigTelao>(CONFIG_PADRAO);
  const [url, setUrl] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("qr");
    setUrl(q && /^https:\/\//.test(q) ? q : `${location.origin}/premium/fotos`);
    return mural().observarConfig(setCfg);
  }, []);
  return <TelaAvulsa><TelaFotos cfg={cfg} url={url} /></TelaAvulsa>;
}
