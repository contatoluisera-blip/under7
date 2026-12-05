"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle, Ban, CalendarDays, Camera, Check, CheckCheck, Clapperboard, Copy, ExternalLink, GraduationCap, LogOut, Mail, Megaphone,
  MessageCircle, Phone, Settings, ShieldCheck, Trash2, Undo2, Users, X,
} from "lucide-react";
import clsx from "clsx";
import { Botao, LogoEscola, campoCls } from "@/components/estudio-ui";
import {
  CONFIG_ESTUDIO_PADRAO, DIAS, NOME_DIA, NOME_FINALIDADE, RETENCAO_MESES, TEXTO_WHATSAPP_PADRAO,
  dataDe, dataExtenso, estudio, faixa, hora, horas, instante, linkWhatsApp, pessoasTxt, valorTxt, whatsappLegivel,
  type Agendamento, type ConfigEstudio, type Finalidade, type Ocupado, type StatusAgendamento,
} from "@/lib/estudio";

type Aba = StatusAgendamento | "todos";
const ABAS: { id: Aba; nome: string; vazio: string }[] = [
  { id: "novo", nome: "Novos", vazio: "Nenhum pedido novo. Assim que alguém pedir um horário, aparece aqui." },
  { id: "contatado", nome: "Em conversa", vazio: "Ninguém em conversa agora." },
  { id: "confirmado", nome: "Confirmados", vazio: "Nenhum horário confirmado ainda." },
  { id: "perdido", nome: "Perdidos", vazio: "Nenhum pedido perdido." },
  { id: "todos", nome: "Todos", vazio: "Nenhum pedido ainda." },
];
const ROTULO: Record<StatusAgendamento, { nome: string; cls: string }> = {
  novo: { nome: "Novo", cls: "bg-rosa text-tinta" },
  contatado: { nome: "Em conversa", cls: "bg-[#ffe066] text-tinta" },
  confirmado: { nome: "Confirmado", cls: "bg-[#5ee08a] text-tinta" },
  perdido: { nome: "Perdido", cls: "bg-white/15 text-off/70" },
};
const ICONE: Record<Finalidade, React.ReactNode> = {
  ensaio: <Camera className="size-4" />, video: <Clapperboard className="size-4" />, portfolio: <GraduationCap className="size-4" />,
};

function haQuanto(ms: number) {
  const m = Math.round((Date.now() - ms) / 60e3);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

export default function EquipeEstudio() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [lista, setLista] = useState<Agendamento[]>([]);
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [cfg, setCfg] = useState<ConfigEstudio>(CONFIG_ESTUDIO_PADRAO);
  const [aba, setAba] = useState<Aba>("novo");
  const [erro, setErro] = useState("");
  const [demo, setDemo] = useState(false);
  const [, tique] = useState(0);

  useEffect(() => { const api = estudio(); setDemo(api.demo); return api.aoMudarLogin(setEmail); }, []);
  useEffect(() => {
    if (!email) return;
    const api = estudio();
    const p1 = api.observarAgendamentos(setLista, () => setErro("Este e-mail não tem permissão para ver os pedidos. Inclua-o na função equipe() das regras do Firestore."));
    const p2 = api.observarOcupados(setOcupados);
    const p3 = api.observarConfig(setCfg);
    const t = setInterval(() => tique((n) => n + 1), 60e3); // atualiza o "há X min"
    return () => { p1(); p2(); p3(); clearInterval(t); };
  }, [email]);

  const contagem = useMemo(() => {
    const c = { novo: 0, contatado: 0, confirmado: 0, perdido: 0, todos: lista.length } as Record<Aba, number>;
    lista.forEach((a) => { c[a.status]++; });
    return c;
  }, [lista]);
  const visiveis = useMemo(() => (aba === "todos" ? lista : lista.filter((a) => a.status === aba)), [lista, aba]);

  useEffect(() => { document.title = `${contagem.novo ? `(${contagem.novo}) ` : ""}Estúdio Under7 · Equipe`; }, [contagem.novo]);

  const falhou = (e: unknown) => { console.error(e); setErro("Não consegui salvar. Confira a internet e se este e-mail é da equipe."); };
  const api = () => { setErro(""); return estudio(); };

  if (email === undefined) return <main className="min-h-dvh bg-tinta" />;
  if (!email) return <Login demo={demo} />;

  return (
    <main className="min-h-dvh bg-tinta pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3">
            <LogoEscola className="w-24" />
            <span className="font-display text-xl uppercase text-rosa">· estúdio · equipe</span>
            {demo && <span className="rounded-full bg-[#ffe066] px-2 py-0.5 text-xs font-extrabold text-tinta">demo</span>}
          </h1>
          <div className="flex items-center gap-3 text-sm text-cinza">
            <span className="hidden sm:inline">{email}</span>
            <a href={demo ? "/estudio?demo" : "/estudio"} target="_blank" className="inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 px-4 font-bold text-off">Página pública <ExternalLink className="size-3.5" /></a>
            <button onClick={() => estudio().sair()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-4 font-bold text-off"><LogOut className="size-4" /> Sair</button>
          </div>
        </header>

        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {ABAS.map((a) => (
            <button key={a.id} onClick={() => setAba(a.id)} className={clsx("relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 font-extrabold", aba === a.id ? "text-tinta" : "bg-white/10")}>
              {aba === a.id && <motion.span layoutId="aba-estudio" className="absolute inset-0 rounded-full bg-off" transition={{ type: "spring", stiffness: 300, damping: 28 }} />}
              <span className="relative">{a.nome}</span>
              <span className={clsx("relative rounded-full px-2 text-xs", a.id === "novo" && contagem.novo ? "bg-rosa text-tinta" : "bg-tinta/15")}>{contagem[a.id]}</span>
            </button>
          ))}
        </div>
        {erro && <p role="alert" className="mb-3 font-semibold text-[#ff8a8a]">{erro}</p>}

        <motion.div layout className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visiveis.map((a) => (
              <Cartao key={a.id} a={a} cfg={cfg} ocupados={ocupados}
                onStatus={(s) => api().definirStatus(a, s).catch(falhou)}
                onApagar={() => api().apagar(a.id).catch(falhou)} />
            ))}
          </AnimatePresence>
        </motion.div>
        {!visiveis.length && <p className="py-16 text-center text-cinza">{ABAS.find((x) => x.id === aba)!.vazio}</p>}

        <div className="mt-10 grid gap-3 lg:grid-cols-2">
          <Painel titulo="Preço, horários e mensagem" icone={<Settings className="size-5" />}>
            <Ajustes cfg={cfg} onSalvar={(c) => api().salvarConfig(c)} onErro={falhou} />
          </Painel>
          <div className="grid content-start gap-3">
            <Painel titulo="Agenda ocupada" icone={<CalendarDays className="size-5" />}>
              <Agenda ocupados={ocupados} lista={lista} onBloquear={(o) => api().bloquear(o).catch(falhou)} onDesbloquear={(id) => api().desbloquear(id).catch(falhou)} />
            </Painel>
            <Painel titulo="Dados pessoais (LGPD)" icone={<ShieldCheck className="size-5" />}>
              <Lgpd lista={lista} onApagar={(ids) => api().apagarVarios(ids).catch(falhou)} />
            </Painel>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ================= cartão do pedido ================= */

function Cartao({ a, cfg, ocupados, onStatus, onApagar }: { a: Agendamento; cfg: ConfigEstudio; ocupados: Ocupado[]; onStatus: (s: StatusAgendamento) => void; onApagar: () => void }) {
  const [apagando, setApagando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const choque = ocupados.find((o) => o.id !== a.id && o.data === a.data && a.inicio < o.fim && a.inicio + a.duracao > o.inicio);
  const passou = instante(a.data, a.inicio) < Date.now();
  const r = ROTULO[a.status];

  function chamar() {
    window.open(linkWhatsApp(cfg, a), "_blank", "noopener");
    if (a.status === "novo") onStatus("contatado");
  }
  function confirmar() {
    if (choque && !window.confirm("Esse horário choca com outro que já está ocupado na agenda. Confirmar mesmo assim?")) return;
    onStatus("confirmado");
  }

  return (
    <motion.article layout initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}
      className={clsx("grid content-start gap-3 rounded-3xl bg-palco p-4 ring-1", a.status === "novo" ? "ring-rosa/60" : "ring-white/10")}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
        <span className={clsx("rounded-full px-2.5 py-1", r.cls)}>{r.nome}</span>
        {a.aluno && <span className="rounded-full bg-white/10 px-2.5 py-1 text-rosa">Aluno(a) Under7</span>}
        <span className="ml-auto font-semibold text-cinza" title={new Date(a.criadoEm).toLocaleString("pt-BR")}>{haQuanto(a.criadoEm)}</span>
      </div>

      <div>
        <h2 className="text-xl font-extrabold leading-tight [overflow-wrap:anywhere]">{a.nome}</h2>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-rosa">{ICONE[a.finalidade]} {NOME_FINALIDADE[a.finalidade]}</p>
      </div>

      <dl className="grid gap-1 rounded-2xl bg-tinta/60 p-3 text-sm">
        <div className="flex items-center gap-2 font-bold first-letter:uppercase"><CalendarDays className="size-4 shrink-0 text-off/50" /><span className="first-letter:uppercase">{dataExtenso(a.data)}</span></div>
        <div className="pl-6 text-off/80">{faixa(a.inicio, a.duracao)} · {horas(a.duracao)}</div>
        <div className="flex items-center gap-2 text-off/80"><Users className="size-4 shrink-0 text-off/50" />{pessoasTxt(a.pessoas)}</div>
        <div className="mt-1 flex items-baseline justify-between border-t border-white/10 pt-2"><dt className="text-off/60">Estimativa</dt><dd className="font-display text-2xl">{valorTxt(a.estimativa)}</dd></div>
      </dl>

      {choque && a.status !== "perdido" && <p className="flex items-start gap-2 rounded-xl bg-[#ff5a5a]/15 p-2.5 text-xs font-bold text-[#ff8a8a]"><AlertTriangle className="size-4 shrink-0" /> Choca com um horário já ocupado ({hora(choque.inicio)}–{hora(choque.fim)}). Ofereça outro horário.</p>}
      {passou && a.status !== "confirmado" && a.status !== "perdido" && <p className="flex items-start gap-2 rounded-xl bg-white/5 p-2.5 text-xs font-bold text-off/60"><AlertTriangle className="size-4 shrink-0" /> Esse horário já passou.</p>}
      {a.observacao && <p className="rounded-xl border-l-4 border-rosa bg-white/5 p-2.5 text-sm text-off/85 [overflow-wrap:anywhere]">“{a.observacao}”</p>}

      <div className="grid gap-1 text-sm">
        <div className="flex items-center gap-2">
          <Phone className="size-4 text-off/50" />
          <a href={`tel:+55${a.whatsapp}`} className="font-bold">{whatsappLegivel(a.whatsapp)}</a>
          <button onClick={() => { navigator.clipboard?.writeText(a.whatsapp).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1200); }); }}
            className="ml-1 inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-bold text-off/60 hover:text-off" aria-label="Copiar número">
            {copiado ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{copiado ? "copiado" : "copiar"}
          </button>
        </div>
        {a.email && <a href={`mailto:${a.email}`} className="flex items-center gap-2 text-off/80 [overflow-wrap:anywhere]"><Mail className="size-4 shrink-0 text-off/50" />{a.email}</a>}
        <p className="flex items-center gap-2 text-xs text-off/50">
          <ShieldCheck className="size-3.5" /> Consentiu em {new Date(a.consentimentoEm).toLocaleDateString("pt-BR")} · política {a.politicaVersao || "?"}
          {a.marketing && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 text-off/80"><Megaphone className="size-3" /> aceita promoções</span>}
        </p>
      </div>

      <button onClick={chamar} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#25d366] text-lg font-extrabold text-tinta transition active:scale-[.98]">
        <MessageCircle className="size-5" /> Chamar no WhatsApp
      </button>

      <div className="grid grid-cols-3 gap-2">
        {a.status === "confirmado"
          ? <Acao onClick={() => onStatus("contatado")} cls="border border-white/25 text-off"><Undo2 className="size-4" /> Desfazer</Acao>
          : <Acao onClick={confirmar} cls="bg-[#5ee08a] text-tinta"><CheckCheck className="size-4" /> Confirmar</Acao>}
        {a.status === "contatado"
          ? <Acao onClick={() => onStatus("novo")} cls="border border-white/25 text-off"><Undo2 className="size-4" /> Novo</Acao>
          : <Acao onClick={() => onStatus("contatado")} cls="bg-[#ffe066] text-tinta" disabled={a.status === "confirmado"}><MessageCircle className="size-4" /> Conversa</Acao>}
        {a.status === "perdido"
          ? <Acao onClick={() => onStatus("contatado")} cls="border border-white/25 text-off"><Undo2 className="size-4" /> Reabrir</Acao>
          : <Acao onClick={() => onStatus("perdido")} cls="bg-white/10 text-off"><Ban className="size-4" /> Perdido</Acao>}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {apagando ? (
          <motion.div key="c" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="grid gap-2 overflow-hidden rounded-2xl bg-[#ff5a5a]/10 p-3 text-sm">
            <p className="font-bold text-[#ff8a8a]">Apagar de vez este pedido e os dados de {a.nome.split(" ")[0]}? Não dá para desfazer.</p>
            <div className="grid grid-cols-2 gap-2">
              <Acao onClick={() => setApagando(false)} cls="border border-white/25 text-off"><X className="size-4" /> Cancelar</Acao>
              <Acao onClick={onApagar} cls="bg-[#ff5a5a] text-tinta"><Trash2 className="size-4" /> Apagar</Acao>
            </div>
          </motion.div>
        ) : (
          <motion.button key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setApagando(true)}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 justify-self-end rounded-full px-3 text-xs font-bold text-off/45 hover:text-[#ff8a8a]">
            <Trash2 className="size-3.5" /> Apagar dados (pedido de exclusão)
          </motion.button>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function Acao({ cls, children, onClick, disabled }: { cls: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} className={clsx("inline-flex min-h-11 items-center justify-center gap-1 rounded-full px-2 text-sm font-extrabold transition active:scale-95 disabled:opacity-30", cls)}>
      {children}
    </button>
  );
}

/* ================= painéis ================= */

function Painel({ titulo, icone, children }: { titulo: string; icone: React.ReactNode; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);
  return (
    <section className="rounded-3xl bg-palco ring-1 ring-white/10">
      <button onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="flex min-h-14 w-full items-center gap-3 px-5 text-left font-extrabold">
        <span className="text-rosa">{icone}</span> {titulo} <span className="ml-auto text-xl">{aberto ? "–" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-5 pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const pequeno = "min-h-11 rounded-xl bg-off px-3 text-base text-tinta outline-none focus:ring-2 focus:ring-rosa";
const HORAS = Array.from({ length: 25 }, (_, i) => i);

function Ajustes({ cfg, onSalvar, onErro }: { cfg: ConfigEstudio; onSalvar: (c: ConfigEstudio) => Promise<void>; onErro: (e: unknown) => void }) {
  const [t, setT] = useState(cfg);
  const [mexeu, setMexeu] = useState(false);
  const [salvo, setSalvo] = useState(false);
  useEffect(() => { if (!mexeu) setT(cfg); }, [cfg, mexeu]);
  const mudar = (p: Partial<ConfigEstudio>) => { setT({ ...t, ...p }); setMexeu(true); };
  const num = (k: keyof ConfigEstudio, rotulo: string, dica: string, min: number, max: number, passo = 1) => (
    <label className="grid gap-1 text-sm font-bold">
      {rotulo}
      <input type="number" inputMode="decimal" min={min} max={max} step={passo} value={String(t[k])} onChange={(e) => mudar({ [k]: Number(e.target.value) } as Partial<ConfigEstudio>)} className={pequeno} />
      <span className="text-xs font-semibold text-off/50">{dica}</span>
    </label>
  );
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3">
        {num("precoHora", "Preço por hora (R$)", "0 mostra “sob consulta”", 0, 100000, 5)}
        {num("antecedenciaHoras", "Antecedência mínima (h)", "Ex.: 24 = só a partir de amanhã", 0, 720)}
        {num("duracaoMin", "Duração mínima (h)", "Menor sessão que dá para pedir", 1, 12)}
        {num("duracaoMax", "Duração máxima (h)", "Maior sessão que dá para pedir", 1, 12)}
        {num("diasAFrente", "Agenda aberta (dias)", "Até quantos dias à frente", 1, 180)}
        {num("maxPessoas", "Máximo de pessoas", "Por sessão", 1, 30)}
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-bold">Horário de funcionamento</legend>
        {DIAS.map((d) => {
          const e = t.funcionamento[d];
          const setE = (p: Partial<typeof e>) => mudar({ funcionamento: { ...t.funcionamento, [d]: { ...e, ...p } } });
          return (
            <div key={d} className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex min-h-11 w-28 cursor-pointer items-center gap-2 font-bold">
                <input type="checkbox" checked={e.aberto} onChange={(x) => setE({ aberto: x.target.checked })} className="size-5 accent-[#f37f9c]" /> {NOME_DIA[d]}
              </label>
              {e.aberto ? (
                <>
                  <select value={e.abre} onChange={(x) => setE({ abre: Number(x.target.value) })} className={pequeno} aria-label={`${NOME_DIA[d]}: abre`}>
                    {HORAS.slice(0, 24).map((h) => <option key={h} value={h}>{hora(h)}</option>)}
                  </select>
                  <span className="text-off/50">até</span>
                  <select value={e.fecha} onChange={(x) => setE({ fecha: Number(x.target.value) })} className={pequeno} aria-label={`${NOME_DIA[d]}: fecha`}>
                    {HORAS.slice(1).map((h) => <option key={h} value={h}>{hora(h)}</option>)}
                  </select>
                </>
              ) : <span className="text-off/40">fechado</span>}
            </div>
          );
        })}
      </fieldset>

      <label className="grid gap-1 text-sm font-bold">
        Mensagem do WhatsApp
        <textarea value={t.textoWhatsApp} maxLength={600} rows={5} onChange={(e) => mudar({ textoWhatsApp: e.target.value })} className="rounded-xl bg-off px-3 py-2 text-base font-normal text-tinta outline-none focus:ring-2 focus:ring-rosa" />
        <span className="text-xs font-semibold text-off/50">Trocas automáticas: {"{nome} {finalidade} {data} {horario} {duracao} {pessoas} {valor}"}. <button type="button" onClick={() => mudar({ textoWhatsApp: TEXTO_WHATSAPP_PADRAO })} className="underline">Voltar ao texto padrão</button></span>
      </label>

      <Botao onClick={() => { onSalvar(t).then(() => { setMexeu(false); setSalvo(true); setTimeout(() => setSalvo(false), 1500); }).catch(onErro); }} disabled={!mexeu && !salvo}>
        {salvo ? <><Check className="size-5" /> Salvo</> : "Salvar ajustes"}
      </Botao>
    </div>
  );
}

function Agenda({ ocupados, lista, onBloquear, onDesbloquear }: { ocupados: Ocupado[]; lista: Agendamento[]; onBloquear: (o: Omit<Ocupado, "id">) => void; onDesbloquear: (id: string) => void }) {
  const hoje = dataDe(Date.now());
  const [data, setData] = useState(hoje);
  const [inicio, setInicio] = useState(9);
  const [fim, setFim] = useState(12);
  const futuros = [...ocupados].filter((o) => o.data >= hoje).sort((a, b) => (a.data + String(a.inicio).padStart(2, "0")).localeCompare(b.data + String(b.inicio).padStart(2, "0")));
  return (
    <div className="grid gap-4">
      <p className="text-sm text-off/60">O público vê só estes horários como “já reservado”, sem nome nem contato. Confirmar um pedido ocupa o horário sozinho; use o bloqueio para aulas, eventos ou manutenção.</p>
      <ul className="grid gap-2">
        {futuros.map((o) => {
          const dono = lista.find((a) => a.id === o.id);
          return (
            <li key={o.id} className="flex items-center gap-3 rounded-2xl bg-tinta/60 p-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-bold first-letter:uppercase">{dataExtenso(o.data, true)} · {hora(o.inicio)}–{hora(o.fim)}</p>
                <p className="truncate text-xs text-off/60">{dono ? `Confirmado: ${dono.nome}` : o.id.startsWith("bloq-") ? "Bloqueio manual" : "Confirmado (pedido apagado)"}</p>
              </div>
              {!dono && <button onClick={() => onDesbloquear(o.id)} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 px-3 text-xs font-bold"><X className="size-3.5" /> Liberar</button>}
            </li>
          );
        })}
        {!futuros.length && <li className="text-sm text-off/50">Nenhum horário ocupado daqui para frente.</li>}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); if (fim > inicio) onBloquear({ data, inicio, fim }); }} className="grid gap-2 rounded-2xl bg-tinta/40 p-3">
        <p className="text-sm font-bold">Bloquear um horário</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="date" value={data} min={hoje} onChange={(e) => setData(e.target.value)} className={pequeno} aria-label="Data" required />
          <select value={inicio} onChange={(e) => setInicio(Number(e.target.value))} className={pequeno} aria-label="Início">{HORAS.slice(0, 24).map((h) => <option key={h} value={h}>{hora(h)}</option>)}</select>
          <span className="text-off/50">até</span>
          <select value={fim} onChange={(e) => setFim(Number(e.target.value))} className={pequeno} aria-label="Fim">{HORAS.slice(1).map((h) => <option key={h} value={h}>{hora(h)}</option>)}</select>
          <button disabled={fim <= inicio} className="min-h-11 rounded-full bg-rosa px-4 font-extrabold text-tinta disabled:opacity-40">Bloquear</button>
        </div>
      </form>
    </div>
  );
}

function Lgpd({ lista, onApagar }: { lista: Agendamento[]; onApagar: (ids: string[]) => void }) {
  const [certeza, setCerteza] = useState(false);
  const limite = Date.now() - RETENCAO_MESES * 30.5 * 86400e3;
  const antigos = lista.filter((a) => a.status !== "confirmado" && a.criadoEm < limite);
  return (
    <div className="grid gap-3 text-sm text-off/75">
      <p>A Política de Privacidade promete apagar pedidos que <strong className="text-off">não viraram contrato</strong> em até {RETENCAO_MESES} meses. Passe aqui de vez em quando.</p>
      <p>Se alguém pedir para apagar os dados, use “Apagar dados” no cartão da pessoa. Para pedidos de acesso ou correção, responda com o que está no cartão.</p>
      {antigos.length ? (
        certeza ? (
          <div className="grid grid-cols-2 gap-2">
            <Acao onClick={() => setCerteza(false)} cls="border border-white/25 text-off">Cancelar</Acao>
            <Acao onClick={() => { onApagar(antigos.map((a) => a.id)); setCerteza(false); }} cls="bg-[#ff5a5a] text-tinta"><Trash2 className="size-4" /> Apagar {antigos.length}</Acao>
          </div>
        ) : (
          <Acao onClick={() => setCerteza(true)} cls="bg-white/10 text-off"><Trash2 className="size-4" /> Apagar {antigos.length} {antigos.length === 1 ? "pedido antigo" : "pedidos antigos"} (mais de {RETENCAO_MESES} meses)</Acao>
        )
      ) : <p className="flex items-center gap-2 font-bold text-[#5ee08a]"><Check className="size-4" /> Nenhum pedido passou do prazo.</p>}
    </div>
  );
}

/* ================= login ================= */

function Login({ demo }: { demo: boolean }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center bg-tinta px-4">
      <motion.form initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }}
        onSubmit={async (e) => {
          e.preventDefault(); setErro(""); setEnviando(true);
          try { await estudio().entrar(email.trim(), senha); } catch { setErro("E-mail ou senha incorretos."); } finally { setEnviando(false); }
        }}
        className="grid w-full max-w-sm gap-4 rounded-3xl bg-palco p-7">
        <LogoEscola className="w-32" />
        <h1 className="font-display text-4xl uppercase leading-none">Estúdio<br /><span className="text-rosa">equipe</span></h1>
        {demo && <p className="rounded-xl bg-[#ffe066] px-3 py-2 text-sm font-bold text-tinta">Modo demonstração: qualquer e-mail e senha entram.</p>}
        <label className="grid gap-1 text-sm font-bold">E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required className={campoCls} /></label>
        <label className="grid gap-1 text-sm font-bold">Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required className={campoCls} /></label>
        {erro && <p role="alert" className="font-semibold text-[#ff8a8a]">{erro}</p>}
        <button disabled={enviando} className="min-h-12 rounded-full bg-rosa font-extrabold text-tinta disabled:opacity-50">{enviando ? "Entrando…" : "Entrar"}</button>
      </motion.form>
    </main>
  );
}
