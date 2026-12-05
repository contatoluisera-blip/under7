"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, CalendarCheck, Clapperboard, GraduationCap, Lock, MessageCircle, Minus, Plus, ShieldCheck, Sparkles } from "lucide-react";
import clsx from "clsx";
import { Brilho, Explosao } from "@/components/marca";
import { Botao, Erro, LogoEscola, Marcador, campoCls } from "@/components/estudio-ui";
import {
  CONFIG_ESTUDIO_PADRAO, FINALIDADES, NOME_FINALIDADE, RETENCAO_MESES, SIGLA_DIA,
  dataExtenso, diaDaSemana, diasDaAgenda, emailValido, estimar, estudio, faixa, horariosDoDia, hora, horas,
  mascararWhatsApp, normalizarWhatsApp, pessoasTxt, reais, valorTxt,
  type ConfigEstudio, type Finalidade, type Ocupado,
} from "@/lib/estudio";

type Etapa = "inicio" | "finalidade" | "quando" | "pessoas" | "dados" | "enviando" | "feito";
const PASSOS: Etapa[] = ["finalidade", "quando", "pessoas", "dados"];
const mola = { type: "spring", stiffness: 220, damping: 24 } as const;
const ICONE: Record<Finalidade, React.ReactNode> = {
  ensaio: <Camera className="size-7" />,
  video: <Clapperboard className="size-7" />,
  portfolio: <GraduationCap className="size-7" />,
};

export default function PaginaEstudio() {
  const [cfg, setCfg] = useState<ConfigEstudio>(CONFIG_ESTUDIO_PADRAO);
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [etapa, setEtapa] = useState<Etapa>("inicio");
  const [fin, setFin] = useState<Finalidade | null>(null);
  const [duracao, setDuracao] = useState(2);
  const [data, setData] = useState<string | null>(null);
  const [inicio, setInicio] = useState<number | null>(null);
  const [pessoas, setPessoas] = useState(1);
  const [nome, setNome] = useState("");
  const [whats, setWhats] = useState("");
  const [email, setEmail] = useState("");
  const [aluno, setAluno] = useState<boolean | null>(null);
  const [obs, setObs] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [armadilha, setArmadilha] = useState(""); // campo invisível contra robôs
  const [erro, setErro] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    const api = estudio();
    setDemo(api.demo);
    const p1 = api.observarConfig(setCfg);
    const p2 = api.observarOcupados(setOcupados);
    return () => { p1(); p2(); };
  }, []);
  useEffect(() => { window.scrollTo(0, 0); setErro(""); }, [etapa]);

  // mantém a duração dentro dos limites configurados
  const dur = Math.min(cfg.duracaoMax, Math.max(cfg.duracaoMin, duracao));
  const estimativa = estimar(cfg, dur);
  const n = PASSOS.indexOf(etapa) + 1;

  function voltar() {
    const i = PASSOS.indexOf(etapa);
    setEtapa(i <= 0 ? "inicio" : PASSOS[i - 1]);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const zap = normalizarWhatsApp(whats);
    const falta =
      nome.trim().length < 2 ? "Escreva seu nome." :
      !zap ? "Confira o WhatsApp: DDD + número, ex.: (61) 99999-9999." :
      email.trim() && !emailValido(email.trim()) ? "Confira o e-mail ou deixe em branco." :
      aluno === null ? "Conte se você é aluno(a) da Under7." :
      !consentimento ? "Para a gente poder te chamar, marque a autorização de contato." : "";
    if (falta) { setErro(falta); return; }
    if (!fin || !data || inicio === null) { setEtapa("finalidade"); return; }
    setErro(""); setEtapa("enviando");
    try {
      if (!armadilha) {
        await Promise.all([
          estudio().enviar({
            finalidade: fin, data, inicio, duracao: dur, pessoas, estimativa,
            nome: nome.trim().slice(0, 80), whatsapp: zap, email: email.trim().slice(0, 120) || undefined,
            aluno: aluno === true, observacao: obs.trim().slice(0, 500) || undefined, consentimento: true, marketing,
          }),
          new Promise((r) => setTimeout(r, 1200)),
        ]);
      }
      setEtapa("feito");
    } catch (err) {
      console.error(err);
      setErro("Não foi possível enviar agora. Confira a internet e tente de novo.");
      setEtapa("dados");
    }
  }

  function recomecar() {
    setFin(null); setData(null); setInicio(null); setPessoas(1); setObs(""); setConsentimento(false); setMarketing(false); setEtapa("finalidade");
  }

  const resumo = fin && data && inicio !== null ? (
    <Resumo fin={fin} data={data} inicio={inicio} duracao={dur} pessoas={pessoas} estimativa={estimativa} precoHora={cfg.precoHora} />
  ) : null;

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-tinta">
      {demo && <p className="sticky top-0 z-50 bg-[#ffe066] py-0.5 text-center text-[11px] font-extrabold text-tinta">modo demonstração · nada é salvo</p>}
      <AnimatePresence mode="wait">
        {etapa === "inicio" && <Inicio key="i" cfg={cfg} onComecar={() => setEtapa("finalidade")} />}

        {etapa === "finalidade" && (
          <Passo key="f" n={n} titulo="O que você quer fazer?" sub="Escolha o tipo de sessão no estúdio." onVoltar={voltar}>
            <div className="grid gap-3">
              {FINALIDADES.map((f, i) => (
                <motion.button key={f.id} type="button" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 * i, ...mola }}
                  onClick={() => { setFin(f.id); setEtapa("quando"); }}
                  className={clsx("group flex min-h-24 items-center gap-4 rounded-3xl border-2 p-4 text-left transition active:scale-[.99]",
                    fin === f.id ? "border-rosa bg-rosa/15" : "border-white/10 bg-palco hover:border-white/30")}>
                  <span className={clsx("grid size-14 shrink-0 place-items-center rounded-2xl transition", fin === f.id ? "bg-rosa text-tinta" : "bg-white/10 text-rosa group-hover:bg-rosa group-hover:text-tinta")}>{ICONE[f.id]}</span>
                  <span className="grid gap-1">
                    <span className="text-lg font-extrabold leading-tight">{f.nome}</span>
                    <span className="text-sm text-off/65">{f.sub}</span>
                  </span>
                  <ArrowRight className="ml-auto size-5 shrink-0 text-off/40 transition group-hover:translate-x-1 group-hover:text-rosa" />
                </motion.button>
              ))}
            </div>
          </Passo>
        )}

        {etapa === "quando" && (
          <Passo key="q" n={n} titulo="Quando?" sub="Escolha quanto tempo, o dia e o horário que você prefere." onVoltar={voltar}
            rodape={<Rodape texto={inicio !== null && data ? `${dataExtenso(data, true)} · ${hora(inicio)}–${hora(inicio + dur)}` : "Escolha um horário"} valor={valorTxt(estimativa)}
              pronto={inicio !== null} onSeguir={() => setEtapa("pessoas")} />}>
            <Quando cfg={cfg} ocupados={ocupados} duracao={dur} setDuracao={(d) => { setDuracao(d); setInicio(null); }}
              data={data} setData={(d) => { setData(d); setInicio(null); }} inicio={inicio} setInicio={setInicio} />
          </Passo>
        )}

        {etapa === "pessoas" && (
          <Passo key="p" n={n} titulo="Quantas pessoas?" sub="Contando você. Assim a equipe prepara o espaço certinho." onVoltar={voltar}
            rodape={<Rodape texto={pessoasTxt(pessoas)} valor={valorTxt(estimativa)} pronto onSeguir={() => setEtapa("dados")} />}>
            <div className="grid gap-6">
              <div className="flex items-center justify-center gap-5">
                <Contador onClick={() => setPessoas(Math.max(1, pessoas - 1))} disabled={pessoas <= 1} rotulo="Menos uma pessoa"><Minus className="size-6" /></Contador>
                <motion.output key={pessoas} initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} aria-live="polite"
                  className="w-28 text-center font-display text-8xl leading-none">{pessoas}</motion.output>
                <Contador onClick={() => setPessoas(Math.min(cfg.maxPessoas, pessoas + 1))} disabled={pessoas >= cfg.maxPessoas} rotulo="Mais uma pessoa"><Plus className="size-6" /></Contador>
              </div>
              <p className="text-center text-sm text-off/60">Até {pessoasTxt(cfg.maxPessoas)} por sessão. Para grupos maiores, conte na observação.</p>
              {resumo}
            </div>
          </Passo>
        )}

        {etapa === "dados" && (
          <Passo key="d" n={n} titulo="Como falamos com você?" sub="Só o necessário para a equipe te chamar no WhatsApp." onVoltar={voltar}>
            <form onSubmit={enviar} className="grid gap-5" noValidate>
              {fin && data && inicio !== null && (
                <button type="button" onClick={() => setEtapa("quando")} className="papel granulado relative flex items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-left text-sm text-tinta">
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">{NOME_FINALIDADE[fin]} · {valorTxt(estimativa)}</span>
                    <span className="block font-semibold opacity-75 first-letter:uppercase">{dataExtenso(data, true)} · {hora(inicio)}–{hora(inicio + dur)} · {pessoasTxt(pessoas)}</span>
                  </span>
                  <span className="shrink-0 text-xs font-extrabold underline underline-offset-2">alterar</span>
                </button>
              )}
              <label className="grid gap-2">
                <span className="font-semibold">Seu nome</span>
                <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" placeholder="Nome e sobrenome" className={campoCls} />
              </label>
              <label className="grid gap-2">
                <span className="font-semibold">WhatsApp</span>
                <input value={whats} onChange={(e) => setWhats(mascararWhatsApp(e.target.value))} type="tel" inputMode="numeric" autoComplete="tel-national"
                  placeholder="(61) 99999-9999" className={campoCls} aria-describedby="dica-zap" />
                <span id="dica-zap" className="text-xs text-off/55">Com DDD. É por aqui que a equipe confirma o horário.</span>
              </label>
              <label className="grid gap-2">
                <span className="font-semibold">E-mail <span className="font-normal text-cinza">(opcional)</span></span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={120} autoComplete="email" placeholder="voce@email.com" className={campoCls} />
              </label>
              <fieldset className="grid gap-2">
                <legend className="mb-2 font-semibold">Você é aluno(a) da Under7?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([true, false] as const).map((v) => (
                    <button key={String(v)} type="button" onClick={() => setAluno(v)} aria-pressed={aluno === v}
                      className={clsx("min-h-12 rounded-2xl border-2 font-extrabold transition", aluno === v ? "border-rosa bg-rosa text-tinta" : "border-white/15 bg-palco")}>
                      {v ? "Sim, sou" : "Não sou"}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="grid gap-2">
                <span className="font-semibold">Observação <span className="font-normal text-cinza">(opcional)</span></span>
                <textarea value={obs} onChange={(e) => setObs(e.target.value)} maxLength={500} rows={3} placeholder="Ideias, referências, se precisa de maquiagem…"
                  className="w-full resize-none rounded-2xl border-2 border-transparent bg-off px-4 py-3 text-base text-tinta outline-none placeholder:text-cinza focus:border-rosa" />
                <span className="text-right text-xs text-cinza">{obs.length}/500</span>
              </label>
              {/* contra robôs: invisível para pessoas */}
              <input value={armadilha} onChange={(e) => setArmadilha(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" name="site" />

              <AvisoPrivacidade />
              <Marcador marcado={consentimento} onChange={setConsentimento}>
                Li a <Link href="/privacidade" target="_blank" className="font-bold text-rosa underline underline-offset-2">Política de Privacidade</Link> e autorizo a Under7 Escola de Artes a usar meus dados para <strong>entrar em contato sobre este agendamento e enviar uma proposta comercial</strong>. <span className="text-rosa">*</span>
              </Marcador>
              <Marcador marcado={marketing} onChange={setMarketing} className="text-off/75">
                Também quero receber novidades e promoções da Under7. <span className="text-cinza">(opcional · dá para cancelar quando quiser)</span>
              </Marcador>
              <Erro texto={erro} />
              <Botao type="submit" className="w-full">Enviar pré-agendamento <ArrowRight className="size-5" /></Botao>
              <p className="text-center text-xs text-off/50">Isto é um pedido de horário. A reserva só vale depois que a equipe confirmar com você.</p>
            </form>
          </Passo>
        )}

        {etapa === "enviando" && <Enviando key="e" />}
        {etapa === "feito" && fin && data && inicio !== null && (
          <Feito key="ok" whats={normalizarWhatsApp(whats)} onOutro={recomecar}>{resumo}</Feito>
        )}
      </AnimatePresence>
    </main>
  );
}

/* ================= etapas ================= */

function Inicio({ cfg, onComecar }: { cfg: ConfigEstudio; onComecar: () => void }) {
  const como = [
    { i: <Sparkles className="size-5" />, t: "Escolha o tipo de sessão e o horário que você quer" },
    { i: <CalendarCheck className="size-5" />, t: "Veja na hora a estimativa de valor" },
    { i: <MessageCircle className="size-5" />, t: "A equipe te chama no WhatsApp para confirmar" },
  ];
  return (
    <motion.section exit={{ opacity: 0, y: -30 }} transition={{ duration: .22 }} className="relative min-h-dvh overflow-hidden">
      <div className="estudio-holofote absolute inset-0" />
      <Brilho className="absolute right-[12%] top-[14%] w-5" />
      <Brilho className="absolute left-[8%] top-[42%] w-3" atraso={1} cor="#f37f9c" />
      <div className="relative mx-auto grid min-h-dvh max-w-5xl content-between gap-10 px-5 pb-8 pt-8 md:grid-cols-[1.1fr_1fr] md:content-center md:gap-14 md:px-8">
        <div className="grid content-start gap-7 md:content-center">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <LogoEscola className="w-36" />
          </motion.div>
          <div className="relative">
            <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 }} className="mb-2 font-marcador text-xl text-rosa">fotos · vídeos · portfólio</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, ...mola }}
              className="pt-[.12em] font-display text-[clamp(64px,20vw,132px)] uppercase leading-[.85]">
              Estúdio<br /><span className="text-rosa">Under7</span>
            </motion.h1>
            <motion.div className="absolute -right-1 top-6 w-16 md:-right-6 md:w-20" initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: .5, type: "spring", stiffness: 240, damping: 12 }}>
              <Explosao className="w-full" />
            </motion.div>
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .35 }} className="max-w-[34ch] text-lg leading-snug text-off/80">
            Alugue o estúdio da Under7 por hora para ensaio fotográfico, vídeos para as redes ou o portfólio do seu aluno. Escolha aqui o horário que você quer.
          </motion.p>
          <motion.span initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1, rotate: -2 }} transition={{ delay: .45, ...mola }}
            className="w-fit rounded-xl bg-off px-4 py-2 font-extrabold text-tinta shadow-[4px_4px_0_#f37f9c]">
            {cfg.precoHora > 0 ? <>{reais(cfg.precoHora)} <span className="font-semibold">por hora</span></> : "Valor por hora sob consulta"}
          </motion.span>
        </div>

        <div className="grid content-end gap-6 md:content-center">
          <motion.ol initial="o" animate="v" variants={{ v: { transition: { staggerChildren: .08, delayChildren: .5 } } }} className="grid gap-3 rounded-3xl bg-palco/80 p-5 ring-1 ring-white/10">
            <li className="text-sm font-extrabold uppercase tracking-wide text-off/60">Como funciona</li>
            {como.map((c, i) => (
              <motion.li key={i} variants={{ o: { opacity: 0, x: 12 }, v: { opacity: 1, x: 0 } }} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rosa font-display text-lg text-tinta">{i + 1}</span>
                <span className="font-semibold leading-snug">{c.t}</span>
              </motion.li>
            ))}
          </motion.ol>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8, ...mola }} className="grid gap-3">
            <button onClick={onComecar}
              className="group inline-flex min-h-16 w-full items-center justify-between rounded-full bg-rosa pl-7 pr-2 text-lg font-extrabold text-tinta shadow-[6px_6px_0_#e8242f] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-[3px_3px_0_#e8242f]">
              Escolher meu horário
              <span className="grid size-12 place-items-center rounded-full bg-tinta text-rosa transition group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
            </button>
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-off/55">
              <Lock className="size-3.5" /> Leva 1 minuto. Sem cadastro e sem pagamento agora.
            </p>
          </motion.div>
          <Rodinha />
        </div>
      </div>
    </motion.section>
  );
}

function Rodinha() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-off/50">
      <span>Under7 Escola de Artes · Águas Claras, DF</span>
      <a href="https://instagram.com/under7artes" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">@under7artes</a>
      <Link href="/privacidade" className="underline underline-offset-2">Privacidade</Link>
    </footer>
  );
}

function Passo({ n, titulo, sub, children, onVoltar, rodape }: { n: number; titulo: string; sub: string; children: React.ReactNode; onVoltar: () => void; rodape?: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: .22, ease: "easeOut" }}
      className="relative min-h-dvh px-5 pt-5">
      <div className="estudio-holofote pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60" />
      <div className={clsx("relative mx-auto grid max-w-xl gap-6", rodape ? "pb-36" : "pb-12")}>
        <header className="grid gap-4">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={onVoltar} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-off/75 hover:text-off">
              <ArrowLeft className="size-4" /> Voltar
            </button>
            <LogoEscola className="w-20" />
            <span className="text-sm font-bold text-cinza">{n} de {PASSOS.length}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" aria-hidden>
            {PASSOS.map((_, i) => (
              <div key={i} className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full rounded-full bg-rosa" initial={{ width: i < n - 1 ? "100%" : "0%" }} animate={{ width: i < n ? "100%" : "0%" }} transition={{ duration: .5 }} />
              </div>
            ))}
          </div>
          <div>
            <h2 className="font-display text-[clamp(40px,11vw,56px)] uppercase leading-none">{titulo}</h2>
            <p className="mt-2 text-off/70">{sub}</p>
          </div>
        </header>
        {children}
      </div>
      {rodape}
    </motion.section>
  );
}

function Rodape({ texto, valor, pronto, onSeguir }: { texto: string; valor: string; pronto: boolean; onSeguir: () => void }) {
  return (
    <motion.div initial={{ y: 80 }} animate={{ y: 0 }} transition={{ delay: .15, ...mola }}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-tinta/90 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-off/70">{texto}</p>
          <p className="truncate font-extrabold text-rosa">Estimativa: {valor}</p>
        </div>
        <Botao onClick={onSeguir} disabled={!pronto} className="shrink-0 px-5">Continuar <ArrowRight className="size-5" /></Botao>
      </div>
    </motion.div>
  );
}

function Quando({ cfg, ocupados, duracao, setDuracao, data, setData, inicio, setInicio }: {
  cfg: ConfigEstudio; ocupados: Ocupado[]; duracao: number; setDuracao: (n: number) => void;
  data: string | null; setData: (d: string) => void; inicio: number | null; setInicio: (h: number) => void;
}) {
  const dias = useMemo(() => diasDaAgenda(cfg, duracao, ocupados), [cfg, duracao, ocupados]);
  const horarios = useMemo(() => (data ? horariosDoDia(cfg, data, duracao, ocupados) : []), [cfg, data, duracao, ocupados]);
  const faixaRef = useRef<HTMLDivElement>(null);
  const opcoes = Array.from({ length: cfg.duracaoMax - cfg.duracaoMin + 1 }, (_, i) => cfg.duracaoMin + i);

  // começa no primeiro dia com horário livre; se o dia escolhido lotar para a nova duração, pula para o próximo
  useEffect(() => {
    const atual = dias.find((d) => d.data === data);
    if (!atual || !atual.livres) {
      const prox = dias.find((d) => d.livres);
      if (prox && prox.data !== data) setData(prox.data);
    }
  }, [dias, data, setData]);
  useEffect(() => {
    if (!data) return;
    faixaRef.current?.querySelector<HTMLElement>(`[data-dia="${data}"]`)?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [data]);

  const nenhum = dias.every((d) => !d.livres);

  return (
    <div className="grid gap-7">
      <section className="grid gap-3">
        <h3 className="flex items-baseline justify-between font-extrabold">1. Quanto tempo? <span className="text-xs font-semibold text-off/50">{cfg.precoHora > 0 && `${reais(cfg.precoHora)}/hora`}</span></h3>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Duração">
          {opcoes.map((h) => (
            <button key={h} type="button" role="radio" aria-checked={duracao === h} onClick={() => setDuracao(h)}
              className={clsx("relative min-h-12 min-w-16 rounded-2xl px-4 font-extrabold transition", duracao === h ? "text-tinta" : "bg-palco ring-1 ring-white/10 hover:ring-white/30")}>
              {duracao === h && <motion.span layoutId="dur" className="absolute inset-0 rounded-2xl bg-rosa" transition={mola} />}
              <span className="relative">{h}h</span>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h3 className="font-extrabold">2. Qual dia?</h3>
        <div ref={faixaRef} className="estudio-dias -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {dias.map((d) => {
            const sel = d.data === data, dia = diaDaSemana(d.data), [, mes, num] = d.data.split("-");
            return (
              <button key={d.data} data-dia={d.data} type="button" disabled={!d.livres} onClick={() => setData(d.data)} aria-pressed={sel}
                aria-label={`${dataExtenso(d.data)}${!d.aberto ? ", fechado" : !d.livres ? ", sem horários" : `, ${d.livres} horários livres`}`}
                className={clsx("relative grid w-[68px] shrink-0 justify-items-center gap-0.5 rounded-2xl py-2.5 transition",
                  sel ? "bg-rosa text-tinta shadow-[3px_3px_0_#e8242f]" : d.livres ? "bg-palco ring-1 ring-white/10 hover:ring-white/30" : "estudio-ocupado bg-palco/50 text-off/30")}>
                <span className="text-xs font-bold uppercase">{SIGLA_DIA[dia]}</span>
                <span className="font-display text-3xl leading-none">{num}</span>
                <span className="text-[11px] font-semibold opacity-70">{["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(mes)]}</span>
                <span className={clsx("mt-0.5 text-[10px] font-bold", sel ? "text-tinta/70" : d.livres ? "text-rosa" : "")}>{!d.aberto ? "fechado" : d.livres ? `${d.livres} livre${d.livres > 1 ? "s" : ""}` : "sem vaga"}</span>
              </button>
            );
          })}
        </div>
        {nenhum && <p className="rounded-2xl bg-palco p-4 text-sm text-off/75">Não há horários livres de {horas(duracao)} nos próximos {cfg.diasAFrente} dias. Tente uma duração menor ou fale com a gente no Instagram <a className="text-rosa underline" href="https://instagram.com/under7artes" target="_blank" rel="noopener noreferrer">@under7artes</a>.</p>}
      </section>

      {data && !nenhum && (
        <section className="grid gap-3">
          <h3 className="font-extrabold">3. Que horas? <span className="font-semibold text-off/60">· {dataExtenso(data)}</span></h3>
          <motion.div key={data + duracao} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {horarios.map((h) => {
              const sel = h.inicio === inicio, livre = h.estado === "livre";
              return (
                <button key={h.inicio} type="button" disabled={!livre} onClick={() => setInicio(h.inicio)} aria-pressed={sel}
                  aria-label={`${faixa(h.inicio, duracao)}${livre ? "" : h.estado === "ocupado" ? ", ocupado" : ", indisponível"}`}
                  className={clsx("relative grid min-h-14 place-items-center rounded-2xl px-2 font-extrabold transition",
                    sel ? "bg-rosa text-tinta shadow-[3px_3px_0_#e8242f]" : livre ? "bg-palco ring-1 ring-white/10 hover:ring-rosa" : h.estado === "ocupado" ? "estudio-ocupado bg-palco/50 text-off/30 line-through" : "bg-palco/40 text-off/25")}>
                  <span>{hora(h.inicio)} – {hora(h.inicio + duracao)}</span>
                </button>
              );
            })}
          </motion.div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-off/60" aria-label="Legenda">
            <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-palco ring-1 ring-white/30" /> livre</li>
            <li className="flex items-center gap-1.5"><span className="estudio-ocupado size-3 rounded bg-palco/50" /> já reservado</li>
            {horarios.some((h) => h.estado === "indisponivel") && <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-palco/40" /> fora do prazo ({cfg.antecedenciaHoras}h de antecedência)</li>}
          </ul>
        </section>
      )}
    </div>
  );
}

function Contador({ children, onClick, disabled, rotulo }: { children: React.ReactNode; onClick: () => void; disabled: boolean; rotulo: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={rotulo}
      className="grid size-16 place-items-center rounded-full bg-palco ring-1 ring-white/15 transition active:scale-90 disabled:opacity-30">
      {children}
    </button>
  );
}

function Resumo({ fin, data, inicio, duracao, pessoas, estimativa, precoHora }: { fin: Finalidade; data: string; inicio: number; duracao: number; pessoas: number; estimativa: number; precoHora: number }) {
  const linhas = [
    ["Sessão", NOME_FINALIDADE[fin]],
    ["Dia", dataExtenso(data)],
    ["Horário", `${faixa(inicio, duracao)} (${horas(duracao)})`],
    ["Pessoas", pessoasTxt(pessoas)],
  ];
  return (
    <section className="papel granulado relative overflow-hidden rounded-3xl p-5 text-tinta">
      <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide">Seu pedido</h3>
      <dl className="grid gap-1.5 text-sm">
        {linhas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3"><dt className="font-semibold opacity-70">{k}</dt><dd className="text-right font-bold first-letter:uppercase">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex items-end justify-between gap-3 border-t-2 border-dashed border-tinta/25 pt-3">
        <div>
          <p className="text-xs font-extrabold uppercase">Estimativa</p>
          {precoHora > 0 && <p className="text-xs font-semibold opacity-70">{reais(precoHora)} × {horas(duracao)}</p>}
        </div>
        <p className="font-display text-4xl leading-none">{estimativa > 0 ? reais(estimativa) : "Sob consulta"}</p>
      </div>
      <p className="mt-3 text-xs font-semibold opacity-70">Valor calculado automaticamente. A proposta final é confirmada pela equipe no WhatsApp.</p>
    </section>
  );
}

function AvisoPrivacidade() {
  return (
    <aside className="flex gap-3 rounded-2xl bg-palco p-4 text-sm leading-snug text-off/75 ring-1 ring-white/10">
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-rosa" />
      <p>
        <strong className="text-off">Seus dados, com cuidado.</strong> Usamos nome, WhatsApp e, se você informar, e-mail só para falar sobre este pedido e enviar a proposta.
        Eles ficam guardados com segurança no Google Firebase, só a equipe da Under7 vê, e são apagados em até {RETENCAO_MESES} meses se o agendamento não for fechado.
        Você pode pedir acesso, correção ou exclusão quando quiser. <Link href="/privacidade" target="_blank" className="font-bold text-rosa underline underline-offset-2">Saiba mais</Link>
      </p>
    </aside>
  );
}

function Enviando() {
  return (
    <motion.section exit={{ opacity: 0 }} className="grid min-h-dvh place-items-center px-6">
      <div className="grid justify-items-center gap-6">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }} className="w-20"><Explosao className="w-full" /></motion.div>
        <p className="font-display text-3xl uppercase">Enviando seu pedido…</p>
      </div>
    </motion.section>
  );
}

function Feito({ whats, children, onOutro }: { whats: string; children: React.ReactNode; onOutro: () => void }) {
  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative min-h-dvh overflow-hidden px-5 py-10">
      <div className="estudio-holofote absolute inset-0" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2, r = 120 + (i % 3) * 36;
        return (
          <motion.div key={i} className="absolute left-1/2 top-28 w-8" initial={{ x: -16, y: -16, scale: 0 }}
            animate={{ x: Math.cos(a) * r - 16, y: Math.sin(a) * r * .6 - 16, scale: [0, 1.2, 1], opacity: [0, 1, .7], rotate: 90 }}
            transition={{ delay: .2 + (i % 4) * .05, duration: .9 }}>
            {i % 3 ? <Explosao className="w-full" cor={i % 2 ? "#e8242f" : "#f37f9c"} pontas={8} /> : <Brilho className="w-full" />}
          </motion.div>
        );
      })}
      <div className="relative mx-auto grid max-w-md gap-6 text-center">
        <motion.div initial={{ scale: .4, rotate: -12 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className="rasgado mx-auto mt-16 bg-off px-6 py-4 text-tinta">
          <h2 className="font-display text-[clamp(34px,10vw,48px)] uppercase leading-[.95]">Pré-agendamento<br />recebido!</h2>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4 }} className="grid gap-3">
          <p className="grid justify-items-center gap-2 text-xl font-extrabold">
            <MessageCircle className="size-7 text-rosa" /> Vamos falar com você no WhatsApp
          </p>
          {whats && <p className="text-off/75">no número <strong className="text-off">{mascararWhatsApp(whats)}</strong>, em breve.</p>}
          <p className="rounded-2xl bg-palco p-4 text-sm text-off/80 ring-1 ring-rosa/40">
            <strong className="text-off">Atenção:</strong> isto é uma <strong className="text-rosa">pretensão de horário</strong>, ainda não é uma reserva confirmada.
            O horário só fica garantido depois que a equipe confirmar com você.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .55 }} className="text-left">{children}</motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .7 }} className="grid gap-3">
          <Botao variante="sec" onClick={onOutro} className="w-full">Fazer outro pedido</Botao>
          <a href="https://instagram.com/under7artes" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-off/70 underline underline-offset-4">Enquanto isso, veja a gente no Instagram @under7artes</a>
        </motion.div>
      </div>
    </motion.section>
  );
}
