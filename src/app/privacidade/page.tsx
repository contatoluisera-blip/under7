import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { POLITICA_DATA, POLITICA_VERSAO, RETENCAO_MESES } from "@/lib/estudio-base";
import "../estudio/estudio.css";

export const metadata: Metadata = {
  title: "Política de Privacidade · Under7 Escola de Artes",
  description: "Como a Under7 Escola de Artes trata os dados pessoais do pré-agendamento do estúdio, conforme a LGPD (Lei 13.709/2018).",
};

/*
 * ATENÇÃO, EQUIPE UNDER7: preencha os trechos marcados em amarelo (classe "preencher") antes de divulgar.
 * Sempre que mudar este texto, atualize POLITICA_VERSAO e POLITICA_DATA em src/lib/estudio-base.ts.
 */
const P = ({ children }: { children: React.ReactNode }) => <span className="preencher">{children}</span>;

export default function Privacidade() {
  return (
    <main className="min-h-dvh bg-tinta px-5 pb-20 pt-6">
      <article className="estudio-texto mx-auto max-w-2xl">
        <Link href="/estudio" className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-off/75 no-underline">
          <ArrowLeft className="size-4" /> Voltar ao estúdio
        </Link>
        <h1 className="mt-4 font-display text-[clamp(44px,12vw,72px)] uppercase leading-[.9] text-off">Política de <span className="text-rosa">Privacidade</span></h1>
        <p className="mt-4! text-sm">Versão {POLITICA_VERSAO} · atualizada em {POLITICA_DATA}</p>

        <p>
          Esta política explica, em linguagem simples, como a <strong>Under7 Escola de Artes</strong> trata os dados pessoais de quem faz um
          pré-agendamento do nosso estúdio de fotos e vídeos neste site, conforme a Lei Geral de Proteção de Dados Pessoais
          (<a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" target="_blank" rel="noopener noreferrer">LGPD, Lei 13.709/2018</a>).
        </p>

        <h2>1. Quem cuida dos seus dados</h2>
        <p>O controlador dos dados é:</p>
        <ul>
          <li><strong>Under7 Escola de Artes</strong>, Águas Claras, Distrito Federal</li>
          <li>Razão social: <P>[preencher razão social]</P></li>
          <li>CNPJ: <P>[preencher CNPJ]</P></li>
          <li>Endereço: <P>[preencher endereço completo com CEP]</P></li>
        </ul>
        <p>
          <strong>Encarregado pelo tratamento de dados (DPO):</strong> <P>[preencher nome do encarregado]</P>, e-mail <P>[preencher e-mail de privacidade]</P>,
          WhatsApp <P>[preencher número]</P>. É com essa pessoa que você fala sobre qualquer assunto desta política.
        </p>

        <h2>2. Quais dados coletamos</h2>
        <p>No pré-agendamento coletamos só o necessário para falar com você e preparar a proposta:</p>
        <ul>
          <li><strong>Nome</strong> e <strong>WhatsApp</strong> (obrigatórios);</li>
          <li><strong>E-mail</strong> (opcional);</li>
          <li>se você é <strong>aluno(a) da Under7</strong>;</li>
          <li>os detalhes do pedido: tipo de sessão, data, horário e duração desejados, número de pessoas, a estimativa de valor e uma <strong>observação</strong> opcional;</li>
          <li>o registro do seu <strong>consentimento</strong>: se você autorizou o contato e, separadamente, se quer receber promoções, a versão desta política e a data e hora em que concordou.</li>
        </ul>
        <p>
          Não pedimos CPF, endereço, data de nascimento nem documentos neste formulário. Por favor, não escreva dados sensíveis (como saúde, religião ou
          dados de crianças além do necessário) no campo de observação.
        </p>
        <p>
          <strong>Menores de idade:</strong> se a sessão for para um aluno menor de 18 anos, o pré-agendamento deve ser feito pelo pai, mãe ou responsável legal,
          com os dados de contato do responsável.
        </p>

        <h2>3. Para que usamos e com qual base legal</h2>
        <ul>
          <li>
            <strong>Entrar em contato sobre o seu pedido, confirmar o horário e enviar a proposta comercial</strong>: com base no seu
            <strong> consentimento</strong> (art. 7º, I) e na execução de <strong>procedimentos preliminares relacionados a contrato</strong> a seu pedido (art. 7º, V).
          </li>
          <li>
            <strong>Enviar novidades e promoções</strong>: só se você marcar a caixa opcional, com base no seu <strong>consentimento</strong> (art. 7º, I).
            Não marcar não muda nada no seu pedido.
          </li>
          <li>
            <strong>Mostrar a agenda do estúdio</strong>: quando um horário é confirmado, a página pública mostra apenas que aquele dia e hora estão ocupados,
            <strong> sem nome nem contato</strong>.
          </li>
        </ul>
        <p>Não usamos seus dados para decisões automatizadas nem para criar perfis, e não vendemos dados.</p>

        <h2>4. Com quem compartilhamos</h2>
        <p>
          Os dados ficam guardados no <strong>Google Firebase</strong> (Cloud Firestore e Firebase Authentication), serviço da Google LLC que atua como
          <strong> operador</strong>: trata os dados só para hospedar o sistema, seguindo nossas instruções e seus próprios compromissos de segurança e privacidade.
          O site é publicado pela <strong>Netlify</strong>, que não recebe os dados do formulário.
        </p>
        <p>
          <strong>Transferência internacional:</strong> os servidores do Google podem ficar fora do Brasil (por exemplo, nos Estados Unidos). Essa transferência
          é feita com base no art. 33 da LGPD, com as garantias contratuais oferecidas pelo Google (termos de processamento de dados e cláusulas-padrão).
        </p>
        <p>
          A equipe da Under7 fala com você pelo <strong>WhatsApp</strong> (Meta), usando o número que você informou. Fora isso, só compartilhamos dados
          se a lei ou uma autoridade exigir.
        </p>

        <h2>5. Por quanto tempo guardamos</h2>
        <ul>
          <li>Pré-agendamentos que <strong>não viram contrato</strong> são apagados em até <strong>{RETENCAO_MESES} meses</strong> depois do pedido.</li>
          <li>Se o agendamento for <strong>fechado</strong>, guardamos os dados pelo tempo do serviço e pelos prazos exigidos por lei (por exemplo, fiscais e de defesa do consumidor).</li>
          <li>O consentimento para promoções vale até você retirá-lo.</li>
        </ul>

        <h2>6. Seus direitos</h2>
        <p>Pelo art. 18 da LGPD, você pode, a qualquer momento e de graça:</p>
        <ul>
          <li>confirmar se tratamos seus dados e <strong>ter acesso</strong> a eles;</li>
          <li><strong>corrigir</strong> dados incompletos, inexatos ou desatualizados;</li>
          <li>pedir <strong>anonimização, bloqueio ou eliminação</strong> de dados desnecessários ou tratados em desacordo com a lei;</li>
          <li>pedir a <strong>portabilidade</strong> dos dados;</li>
          <li>pedir a <strong>eliminação</strong> dos dados tratados com base no consentimento;</li>
          <li>saber com quem compartilhamos seus dados;</li>
          <li>saber que pode não dar o consentimento e o que acontece se não der (sem o contato, não conseguimos responder ao pedido);</li>
          <li><strong>retirar o consentimento</strong>, inclusive só o de promoções;</li>
          <li>reclamar à <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">Autoridade Nacional de Proteção de Dados (ANPD)</a>.</li>
        </ul>
        <p>
          <strong>Como pedir:</strong> mande uma mensagem para o encarregado (item 1) ou responda no próprio WhatsApp em que a equipe falou com você, dizendo
          o que deseja. Podemos pedir uma confirmação simples de que o número é seu. Respondemos em até <strong>15 dias</strong>.
        </p>

        <h2>7. Como protegemos</h2>
        <ul>
          <li>O site usa conexão criptografada (HTTPS) e os dados ficam criptografados nos servidores do Google.</li>
          <li>Regras de segurança do banco de dados deixam o público <strong>apenas enviar</strong> um pedido: ninguém de fora consegue ler pedidos, nem os próprios.</li>
          <li>Só pessoas autorizadas da equipe, com login e senha individuais, veem os pedidos.</li>
          <li>Coletamos o mínimo de dados e apagamos o que não é mais necessário.</li>
          <li>Seus dados nunca vão no endereço (URL) das páginas.</li>
        </ul>
        <p>Se acontecer um incidente de segurança que possa causar risco ou dano relevante, avisaremos você e a ANPD, como manda a lei.</p>

        <h2>8. Cookies</h2>
        <p>
          Este site <strong>não usa cookies de publicidade nem ferramentas de análise ou rastreamento</strong>. Usamos apenas o armazenamento técnico
          essencial para o funcionamento (por exemplo, manter a sessão de login da equipe). Por isso não exibimos aviso de cookies.
        </p>

        <h2>9. Mudanças nesta política</h2>
        <p>
          Se esta política mudar, publicaremos a nova versão aqui com a data de atualização. Cada pré-agendamento guarda a versão que estava valendo
          quando você concordou.
        </p>

        <p className="mt-10! text-sm">
          Under7 Escola de Artes · Águas Claras, DF ·{" "}
          <a href="https://instagram.com/under7artes" target="_blank" rel="noopener noreferrer">@under7artes</a>
        </p>
      </article>
    </main>
  );
}
